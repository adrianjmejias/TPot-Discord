import { readFile } from 'node:fs/promises';
import {
  AutoModerationActionType, ChannelType, Client, Events, GatewayIntentBits, PermissionFlagsBits, Routes,
} from 'discord.js';
import { createPhishingFeed, feedRefreshInterval } from './phishing-feed.mjs';
import { createSpamDetector, phishingEvidence } from './spam-guard.mjs';

const idPattern = /^\d{17,20}$/u;
const hostPattern = /^(?:[a-z0-9-]+\.)+[a-z0-9-]+$/u;
const token = process.env.DISCORD_BOT_TOKEN?.trim();
const guildId = process.env.TPOT_GUILD_ID?.trim();
const modLogId = process.env.TPOT_MOD_LOG_CHANNEL_ID?.trim();
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.AutoModerationExecution],
  allowedMentions: { parse: [], repliedUser: false },
});
const detect = createSpamDetector();
const bansInProgress = new Set();

function logError(error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(token ? message.replaceAll(token, '[redacted]') : message);
}

function canUseLog(log) {
  const { everyone } = log.guild.roles;
  const bot = log.guild.members.me;
  return bot && log.permissionsFor(everyone)?.has(PermissionFlagsBits.ViewChannel) === false
    && log.permissionsFor(bot)?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]);
}

async function review({ member, evidence, channelId, messageId, at }, log) {
  if (!member || member.id === client.user.id || member.guild.id !== guildId || bansInProgress.has(member.id)) return;
  if (member.permissions.any([PermissionFlagsBits.ManageGuild, PermissionFlagsBits.ManageMessages, PermissionFlagsBits.ModerateMembers])) return;

  const decision = detect({
    evidence,
    userId: member.id,
    channelId,
    messageId,
    joinedAt: member.joinedTimestamp,
    at,
  });
  if (!decision) return;

  if (!canUseLog(log) || !member.bannable) {
    console.error(`TPOT Tools could not safely apply the scam ban to member ${member.id}. Check its role and private log.`);
    return;
  }

  bansInProgress.add(member.id);
  try {
    const { reason, messages } = decision;
    await member.ban({ deleteMessageSeconds: 0, reason: `TPOT Tools: ${reason}` });
    const visible = messages.filter(message => message.messageId);
    const cleanup = await Promise.allSettled(visible.map(message => client.rest.delete(Routes.channelMessage(message.channelId, message.messageId))));
    const uncleared = cleanup.flatMap((result, index) => {
      if (result.status === 'fulfilled' || Number(result.reason?.code) === 10008) return [];
      logError(result.reason);
      return [visible[index].messageId];
    });
    await log.send({
      content: [
        '**Scam account banned**',
        `Member: <@${member.id}> (ID: ${member.id})`,
        `Channel: <#${channelId}>`,
        `Reason: ${reason}`,
        `Visible scam posts cleared: ${visible.length - uncleared.length}`,
        ...(uncleared.length ? [`Check these message IDs: ${uncleared.join(', ')}`] : []),
      ].join('\n'),
    });
  } finally {
    bansInProgress.delete(member.id);
  }
}

async function reviewAutoMod(action, log, checkContent) {
  if (action.guild.id !== guildId || action.action.type !== AutoModerationActionType.BlockMessage || !action.channelId || !action.content) return;
  const evidence = checkContent(action.content);
  if (!evidence) return;
  const at = Date.now();
  const member = await action.guild.members.fetch({ user: action.userId, force: true });
  await review({ member, evidence, channelId: action.channelId, at }, log);
}

async function run() {
  if (!token || !idPattern.test(guildId ?? '') || !idPattern.test(modLogId ?? '')) {
    throw new Error('Set DISCORD_BOT_TOKEN, TPOT_GUILD_ID, and TPOT_MOD_LOG_CHANNEL_ID in the local .env file.');
  }
  const blocklistFile = new URL('../phishing-domains.json', import.meta.url);
  const list = await readFile(blocklistFile, 'utf8').catch(error => {
    if (error.code === 'ENOENT') return '[]';
    throw error;
  });
  const blockedHosts = JSON.parse(list);
  if (!Array.isArray(blockedHosts) || !blockedHosts.every(host => typeof host === 'string' && hostPattern.test(host))) {
    throw new Error('Use a JSON array of lowercase host names in phishing-domains.json.');
  }
  const feed = createPhishingFeed();
  const cachedCount = await feed.restore().catch(logError);
  if (cachedCount) console.log(`Loaded ${cachedCount} cached PhishDestroy domains.`);
  const checkContent = content => phishingEvidence(content, blockedHosts, feed);

  client.on(Events.Error, logError);
  const ready = new Promise(resolve => client.once(Events.ClientReady, resolve));
  await client.login(token);
  await ready;

  const log = await client.channels.fetch(modLogId);
  if (log?.type !== ChannelType.GuildText || log.guildId !== guildId || !canUseLog(log)) {
    throw new Error('Use a private server text channel and grant TPOT Tools permission to read and post moderation alerts there.');
  }

  const bot = log.guild.members.me;
  if (!bot.permissions.has([PermissionFlagsBits.BanMembers, PermissionFlagsBits.ManageMessages, PermissionFlagsBits.ManageGuild])) {
    throw new Error('Enable Ban Members, Manage Messages, and Manage Server for scam moderation.');
  }

  client.on(Events.MessageCreate, message => {
    if (message.guildId !== guildId || message.author.id === client.user.id || message.webhookId || message.system) return;
    const embeds = message.embeds.filter(embed => embed.data.type === 'rich');
    const content = [message.content, ...embeds.flatMap(embed => [
      embed.title,
      embed.description,
      embed.url,
      ...embed.fields.flatMap(field => [field.name, field.value]),
    ])].filter(Boolean).join('\n');
    const evidence = checkContent(content);
    if (evidence) review({ member: message.member, evidence, channelId: message.channelId, messageId: message.id, at: message.createdTimestamp }, log).catch(logError);
  });
  client.on(Events.AutoModerationActionExecution, action => reviewAutoMod(action, log, checkContent).catch(logError));

  const refreshFeed = () => feed.refresh()
    .then(count => console.log(`Refreshed PhishDestroy feed with ${count} domains.`))
    .catch(error => logError(new Error(`PhishDestroy refresh failed: ${error.message}`)));
  const refreshTimer = setInterval(refreshFeed, feedRefreshInterval).unref();
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
    clearInterval(refreshTimer);
    client.destroy();
  });
  console.log(`Scam detection is listening in ${log.guild.name}.`);
  void refreshFeed();
}

run().catch(error => {
  logError(error);
  client.destroy();
  process.exitCode = 1;
});
