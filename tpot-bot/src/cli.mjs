import { mkdir, open, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { discordClient } from './discord.mjs';
import { categories, channels, defaults, permissions, posts, roles } from './manifest.mjs';
import { setup } from './setup.mjs';

const snowflake = /^\d{17,20}$/;
const [command, ...args] = process.argv.slice(2);
const has = option => args.includes(option);
const onboarding = has('--onboarding') || has('--standard');
const prepare = has('--prepare');
const stateDirectory = new URL('../.tpot-state/', import.meta.url);

async function run() {
  if (command === 'preview') {
    console.log('TPOT Tools server configuration');
    console.log(`Default channels: ${defaults.map(key => `#${channels[key].name}`).join(', ')}`);
    for (const [key, category] of Object.entries(categories)) {
      const names = Object.values(channels).filter(channel => channel.category === key).map(channel => `${channel.name} (${channel.type})`);
      console.log(`${category.name}: ${names.join(', ')}`);
    }
    console.log(`Roles: ${Object.values(roles).join(', ')}`);
    console.log(`Starter forum posts: ${posts.length}`);
    return;
  }

  if (command === 'invite') {
    const [appId, guildId] = args;
    if (!snowflake.test(appId ?? '') || !snowflake.test(guildId ?? '')) {
      throw new Error('Use npm run invite -- APPLICATION_ID SERVER_ID.');
    }
    const permissionBits = Object.values(permissions).reduce((bits, permission) => bits | permission, 0n);
    const url = new URL('https://discord.com/oauth2/authorize');
    url.search = new URLSearchParams({
      client_id: appId, scope: 'bot', permissions: String(permissionBits),
      guild_id: guildId, disable_guild_select: 'true', integration_type: '0',
    });
    console.log(url.href);
    return;
  }

  const allowed = ['--prepare', '--onboarding', '--standard'];
  if (!['plan', 'apply'].includes(command) || args.some(arg => !allowed.includes(arg)) || (prepare && onboarding)) {
    throw new Error('Use preview, invite, plan, or apply. Use --prepare by itself, or use --onboarding.');
  }
  const guildId = process.env.TPOT_GUILD_ID?.trim();
  const token = process.env.DISCORD_BOT_TOKEN?.trim();
  if (!snowflake.test(guildId ?? '') || !token) {
    throw new Error('Set TPOT_GUILD_ID and DISCORD_BOT_TOKEN in the local .env file.');
  }
  const apply = command === 'apply';
  const stateFile = new URL(`${guildId}.json`, stateDirectory);
  const lockFile = new URL(`${guildId}.lock`, stateDirectory);
  let lock;
  if (apply) {
    await mkdir(stateDirectory, { recursive: true, mode: 0o700 });
    try {
      lock = await open(lockFile, 'wx', 0o600);
    } catch (error) {
      if (error.code === 'EEXIST') throw new Error(`A setup run has the lock at ${fileURLToPath(lockFile)}. Check whether that run is active before removing a stale lock.`);
      throw error;
    }
  }

  try {
    const state = { roles: {}, categories: {}, channels: {}, posts: {} };
    try {
      Object.assign(state, JSON.parse(await readFile(stateFile, 'utf8')));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    const save = async () => {
      const tempFile = new URL(`${guildId}.tmp`, stateDirectory);
      await writeFile(tempFile, `${JSON.stringify(state, null, 2)}\n`, { mode: 0o600 });
      await rename(tempFile, stateFile);
    };
    let changes = 0;
    await setup({
      request: discordClient(token), guildId, state, save, apply, onboarding, prepare,
      log: message => {
        if (!/^(Server:|Enable Community)/.test(message)) changes += 1;
        console.log(message);
      },
    });
    console.log(`${changes} ${apply ? 'applied' : 'planned'} Discord changes.`);
  } finally {
    if (lock) {
      await lock.close();
      await unlink(lockFile);
    }
  }
}

try {
  await run();
} catch (error) {
  const secret = process.env.DISCORD_BOT_TOKEN?.trim();
  console.error(secret ? String(error.message).replaceAll(secret, '[redacted]') : error.message);
  process.exitCode = 1;
}
