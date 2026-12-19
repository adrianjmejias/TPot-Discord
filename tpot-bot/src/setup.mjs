import { isDeepStrictEqual as equal } from 'node:util';
import { noMentions } from './discord.mjs';
import { permissions as p, channelTypes, roles, categories, channels, defaults, prompts, posts, welcome } from './manifest.mjs';

function matchResource(resources, savedId, matches, label) {
  const saved = resources.find(resource => resource.id === savedId);
  if (saved) return saved;
  const candidates = resources.filter(matches);
  if (candidates.length > 1) throw new Error(`Found more than one match for ${label}. Select the correct ID in the state file.`);
  return candidates[0];
}

function overwrite(id, type, allow = 0n, deny = 0n) {
  return { id, type, allow: String(allow), deny: String(deny) };
}

function channelOverwrites(spec, resource, guildId, botId, roleIds) {
  const existing = resource?.permission_overwrites ?? [];
  if (spec.access) {
    const allowedRoles = spec.access.map(role => roleIds[role]);
    const required = [
      overwrite(guildId, 0, 0n, p.view),
      overwrite(botId, 1, p.view | p.read | p.send | p.sendInThreads),
      ...allowedRoles.map(id => overwrite(id, 0, p.view | p.read | p.send | p.sendInThreads)),
    ];
    for (const entry of existing) {
      if (!required.some(item => item.id === entry.id) && (BigInt(entry.allow) & p.view)) {
        throw new Error(`Review the extra View Channel grant on ${spec.name} before applying private channel settings.`);
      }
    }
    return [...existing.filter(entry => !required.some(item => item.id === entry.id)), ...required];
  }

  if (spec.readOnly) {
    const everyone = existing.find(entry => entry.id === guildId);
    const blocked = p.send | p.sendInThreads | p.publicThreads | p.privateThreads;
    const bot = existing.find(entry => entry.id === botId);
    return [
      ...existing.filter(entry => entry.id !== guildId && entry.id !== botId),
      overwrite(guildId, 0, BigInt(everyone?.allow ?? '0') & ~blocked, BigInt(everyone?.deny ?? '0') | blocked),
      overwrite(botId, 1, BigInt(bot?.allow ?? '0') | p.send, BigInt(bot?.deny ?? '0') & ~p.send),
    ];
  }

  if (spec.type === 'forum') {
    const everyone = existing.find(entry => entry.id === guildId);
    const publicForum = p.view | p.read | p.send | p.sendInThreads;
    if ((BigInt(everyone?.deny ?? '0') & p.view) !== 0n) {
      throw new Error(`Review the existing private access on ${spec.name} before using it as a shared forum.`);
    }
    return [
      ...existing.filter(entry => entry.id !== guildId),
      overwrite(guildId, 0, BigInt(everyone?.allow ?? '0') | publicForum, BigInt(everyone?.deny ?? '0') & ~publicForum),
    ];
  }
}

function changedChannel(current, desired) {
  const sortPermissions = entries => entries.map(({ id, type, allow, deny }) => ({ id, type, allow, deny })).sort((a, b) => a.id.localeCompare(b.id));
  return Object.fromEntries(Object.entries(desired).filter(([key, value]) => {
    switch (key) {
      case 'permission_overwrites': return !equal(sortPermissions(current[key] ?? []), sortPermissions(value));
      case 'available_tags': return !equal((current[key] ?? []).map(tag => tag.name), value.map(tag => tag.name));
      case 'flags': return ((current[key] ?? 0) & 16) !== (value & 16);
      default: return !equal(current[key] ?? null, value);
    }
  }));
}

export function onboardingSettings(current, roleIds, channelIds) {
  const prior = current.prompts ?? [];
  const owned = prompt => prompts.some(spec => spec.title === prompt.title || spec.previousTitle === prompt.title);
  const settings = prompts.map(spec => {
    const previous = prior.find(prompt => prompt.title === spec.title || prompt.title === spec.previousTitle);
    return {
      ...(previous && { id: previous.id }),
      type: 0,
      title: spec.title,
      required: false,
      single_select: false,
      in_onboarding: Boolean(spec.onJoin),
      options: spec.options.map(option => {
        const title = option.title ?? roles[option.role];
        const id = roleIds[option.role];
        const old = previous?.options.find(item => item.title === title || (id && item.role_ids.includes(id)));
        return {
          ...(old && { id: old.id, emoji_id: old.emoji?.id ?? null, emoji_name: old.emoji?.name ?? null, emoji_animated: old.emoji?.animated ?? false }),
          title,
          description: old?.description ?? null,
          channel_ids: (option.channels ?? []).map(key => channelIds[key]),
          role_ids: id ? [id] : [],
        };
      }),
    };
  });
  for (const { options, ...prompt } of prior.filter(prompt => !owned(prompt))) {
    settings.push({ ...prompt, options: options.map(({ emoji, ...option }) => ({
      ...option, emoji_id: emoji?.id ?? null, emoji_name: emoji?.name ?? null, emoji_animated: emoji?.animated ?? false,
    })) });
  }

  const ownDefaults = defaults.map(key => channelIds[key]);
  return {
    enabled: true,
    mode: 0,
    default_channel_ids: [...new Set([...ownDefaults, ...(current.default_channel_ids ?? [])])],
    prompts: settings,
  };
}

function normalizedOnboarding(settings) {
  return {
    enabled: settings.enabled,
    mode: settings.mode,
    default_channel_ids: [...settings.default_channel_ids].sort(),
    prompts: settings.prompts.map(prompt => ({
      id: prompt.id,
      title: prompt.title,
      type: prompt.type,
      required: prompt.required,
      single_select: prompt.single_select,
      in_onboarding: prompt.in_onboarding,
      options: prompt.options.map(option => ({
        id: option.id,
        title: option.title,
        description: option.description ?? null,
        channel_ids: [...option.channel_ids].sort(),
        role_ids: [...option.role_ids].sort(),
        emoji_id: option.emoji_id ?? option.emoji?.id ?? null,
        emoji_name: option.emoji_name ?? option.emoji?.name ?? null,
        emoji_animated: option.emoji_animated ?? option.emoji?.animated ?? false,
      })),
    })),
  };
}

export async function setup({ request, guildId, state, save, log, apply, onboarding, prepare }) {
  const base = `/guilds/${guildId}`;
  const [guild, bot, existingRoles, existingChannels] = await Promise.all([
    request('GET', base), request('GET', '/users/@me'), request('GET', `${base}/roles`), request('GET', `${base}/channels`),
  ]);
  const community = guild.features.includes('COMMUNITY');
  if (apply && !community && !prepare) {
    throw new Error('Enable Community in Discord first, or run apply -- --prepare to create the settings channels.');
  }
  if (apply && !existingRoles.some(role => role.tags?.bot_id === bot.id)) {
    throw new Error('Install this Discord application as a server bot before applying the setup.');
  }
  log(`Server: ${guild.name} (${guildId})`);
  if (!community && !prepare) log('Enable Community before you apply this plan.');

  const roleIds = {};
  const categoryIds = {};
  const channelIds = {};
  const channelObjects = {};
  const remember = async (group, key, id) => {
    if (!apply || state[group][key] === id) return;
    state[group][key] = id;
    await save();
  };
  const add = async (method, path, payload, label) => {
    log(label);
    if (apply) return request(method, path, payload);
  };

  for (const [key, name] of Object.entries(roles)) {
    if (prepare && key !== 'moderator') continue;
    const oldName = name.endsWith(' Pot') ? name.replace(/ Pot$/, ' Pod') : name;
    let role = matchResource(existingRoles, state.roles[key], item => !item.managed && item.id !== guildId && [name, oldName].includes(item.name), name);
    if (role?.managed || role?.id === guildId) throw new Error(`The saved ID for ${name} points to a managed or default role.`);
    if (role && key !== 'moderator' && (BigInt(role.permissions) !== 0n || role.mentionable || role.hoist)) {
      throw new Error(`Review ${role.name}. Member-choice roles must have zero server permissions, no role group, and no public mentions.`);
    }
    if (!role) role = await add('POST', `${base}/roles`, { name, permissions: '0', mentionable: false, hoist: false }, `Create role: ${name}`);
    else if (role.name !== name) await add('PATCH', `${base}/roles/${role.id}`, { name }, `Rename role: ${role.name} → ${name}`);
    roleIds[key] = role?.id ?? `pending:role:${key}`;
    await remember('roles', key, roleIds[key]);
  }

  const selected = prepare ? { rules: channels.rules, modChat: channels.modChat } : channels;
  const channelSpecs = [
    ...Object.entries(categories).filter(([key]) => Object.values(selected).some(channel => channel.category === key))
      .map(([key, spec]) => ({ key, ...spec, type: 'category', previousName: key === 'regions' ? 'Regional pods' : undefined })),
    ...Object.entries(selected).map(([key, spec]) => ({ key, ...spec })),
  ];

  for (const spec of channelSpecs) {
    const type = channelTypes[spec.type];
    const parent = spec.category ? categoryIds[spec.category] : null;
    const access = spec.access ?? categories[spec.category]?.access;
    const group = spec.type === 'category' ? 'categories' : 'channels';
    const candidates = existingChannels.filter(item => item.type === type && [spec.name, spec.previousName].includes(item.name));
    const exactParent = candidates.filter(item => (item.parent_id ?? null) === parent);
    const resources = exactParent.length || (!spec.bootstrap && !spec.previousName) ? exactParent : candidates;
    let current = matchResource(existingChannels, state[group][spec.key], item => resources.includes(item), spec.name);
    if (current && current.type !== type) throw new Error(`The saved channel for ${spec.name} has a different channel type.`);
    const desired = { name: spec.name };
    if (spec.category) desired.parent_id = parent;
    if (spec.topic && (!spec.bootstrap || !current?.topic)) desired.topic = spec.topic;
    if (spec.userLimit) desired.user_limit = spec.userLimit;
    const overrides = channelOverwrites({ ...spec, access }, current, guildId, bot.id, roleIds);
    if (overrides) desired.permission_overwrites = overrides;

    if (spec.type === 'forum') {
      const present = current?.available_tags ?? [];
      const missing = spec.tags.filter(name => !present.some(tag => tag.name === name));
      if (missing.length) desired.available_tags = [...present, ...missing.map(name => ({ name, moderated: false }))];
      desired.default_forum_layout = spec.gallery ? 2 : 1;
      desired.default_auto_archive_duration = 10080;
      if (spec.requireTag) desired.flags = (current?.flags ?? 0) | 16;
    }

    if (current) {
      const patch = changedChannel(current, desired);
      if (Object.keys(patch).length) {
        current = await add('PATCH', `/channels/${current.id}`, patch, `Update ${spec.type}: ${spec.name}`) ?? current;
      }
    } else {
      const { flags, ...create } = desired;
      current = await add('POST', `${base}/channels`, { type, ...create }, `Create ${spec.type}: ${spec.name}`);
      if (flags !== undefined) {
        current = await add('PATCH', `/channels/${current?.id ?? `pending:channels:${spec.key}`}`, { flags },
          `Require a forum tag in #${spec.name}`) ?? current;
      }
    }

    const id = current?.id ?? `pending:${group}:${spec.key}`;
    if (group === 'categories') categoryIds[spec.key] = id;
    else {
      channelIds[spec.key] = id;
      channelObjects[spec.key] = current;
    }
    await remember(group, spec.key, id);
  }

  if (!state.posts.welcome) {
    const existing = channelObjects.rules ? await request('GET', `/channels/${channelIds.rules}/messages?limit=100`) : [];
    const match = existing.find(message => message.content === welcome);
    const message = match ?? await add('POST', `/channels/${channelIds.rules}/messages`, {
      content: welcome, allowed_mentions: noMentions, nonce: 'tpot-welcome-v1', enforce_nonce: true,
    }, 'Publish the rules and welcome message');
    if (message) await remember('posts', 'welcome', message.id);
  }

  if (prepare) return;

  const pendingPosts = posts.filter(post => !state.posts[post.key]);
  const byForum = Map.groupBy(pendingPosts, post => post.channel);
  const active = pendingPosts.length && Object.keys(channelObjects).some(key => channelObjects[key])
    ? (await request('GET', `${base}/threads/active`)).threads : [];
  for (const [key, seeds] of byForum) {
    const forumId = channelIds[key];
    const existing = active.filter(thread => thread.parent_id === forumId);
    if (channelObjects[key]) {
      let before;
      do {
        const query = new URLSearchParams({ limit: '100' });
        if (before) query.set('before', before);
        const page = await request('GET', `/channels/${forumId}/threads/archived/public?${query}`);
        existing.push(...page.threads);
        if (!page.has_more) break;
        const next = page.threads.at(-1)?.thread_metadata.archive_timestamp;
        if (!next || next === before) throw new Error(`Discord did not advance archived posts for ${channels[key].name}.`);
        before = next;
      } while (true);
    }

    for (const seed of seeds) {
      const match = matchResource(existing, undefined, thread => [seed.title, seed.previousTitle].includes(thread.name), seed.title);
      if (match && match.name !== seed.title) {
        await add('PATCH', `/channels/${match.id}`, { name: seed.title }, `Rename forum post: ${match.name} → ${seed.title}`);
      }
      const appliedTags = seed.tags.map(name => channelObjects[key]?.available_tags?.find(tag => tag.name === name)?.id);
      if (apply && !match && appliedTags.some(id => !id)) throw new Error(`Discord did not return every tag for ${seed.title}.`);
      const thread = match ?? await add('POST', `/channels/${forumId}/threads`, {
        name: seed.title, auto_archive_duration: 10080,
        applied_tags: appliedTags.filter(Boolean), message: { content: seed.text, allowed_mentions: noMentions },
      }, `Create forum post in #${channels[key].name}: ${seed.title}`);
      if (thread) await remember('posts', seed.key, thread.id);
    }
  }

  if (onboarding) {
    const current = await request('GET', `${base}/onboarding`);
    const settings = onboardingSettings(current, roleIds, channelIds);
    if (!equal(normalizedOnboarding(current), normalizedOnboarding(settings))) {
      await add('PUT', `${base}/onboarding`, settings, 'Publish Community Onboarding');
    }
  }
}
