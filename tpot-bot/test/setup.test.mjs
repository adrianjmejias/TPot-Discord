import assert from 'node:assert/strict';
import test from 'node:test';
import { discordClient } from '../src/discord.mjs';
import { permissions as p, welcome } from '../src/manifest.mjs';
import { setup } from '../src/setup.mjs';

const guildId = '100000000000000001';
const botId = '100000000000000002';
const generalId = '100000000000000003';
const freshState = () => ({ roles: {}, categories: {}, channels: {}, posts: {} });

function simulate({ community = true } = {}) {
  let sequence = 100;
  const id = () => String(sequence++);
  const calls = [];
  const guild = { id: guildId, name: 'Test TPOT', features: community ? ['COMMUNITY'] : [] };
  const roles = [{ id: guildId, name: '@everyone' }, { id: id(), name: 'TPOT Tools', managed: true, tags: { bot_id: botId } }];
  const channels = [{ id: generalId, name: 'general', type: 0, permission_overwrites: [] }];
  const messages = [];
  const threads = [];
  let onboarding = { enabled: false, mode: 0, prompts: [], default_channel_ids: [] };
  const request = async (method, path, body) => {
    calls.push({ method, path, body });
    const route = path.split('?')[0].split('/').slice(1);
    const resource = route[2];
    if (method === 'GET') {
      if (path === '/users/@me') return { id: botId };
      if (route[0] === 'channels') {
        if (resource === 'messages') return structuredClone(messages);
        return { threads: threads.filter(thread => thread.parent_id === route[1] && thread.archived), has_more: false };
      }
      if (resource === 'roles') return structuredClone(roles);
      if (resource === 'channels') return structuredClone(channels);
      if (resource === 'onboarding') return structuredClone(onboarding);
      if (resource === 'threads') return { threads: threads.filter(thread => !thread.archived) };
      return guild;
    }
    if (method === 'PUT' && resource === 'onboarding') {
      onboarding = { ...body, prompts: body.prompts.map(prompt => ({
        ...prompt, id: prompt.id ?? id(), options: prompt.options.map(option => ({ ...option, id: option.id ?? id() })),
      })) };
      return structuredClone(onboarding);
    }
    if (method === 'PATCH') {
      const list = route[0] === 'channels' ? [...channels, ...threads] : roles;
      const entry = list.find(item => item.id === route.at(-1));
      assert.ok(entry, path);
      Object.assign(entry, body);
      return structuredClone(entry);
    }
    if (method === 'POST') {
      if (resource === 'messages') {
        const message = { ...body, id: id(), author: { id: botId } };
        messages.push(message);
        return message;
      }
      if (resource === 'threads') {
        assert.equal(body.message.allowed_mentions.parse.length, 0);
        const thread = { id: id(), parent_id: route[1], ...body };
        threads.push(thread);
        return thread;
      }
      const entry = { ...body, id: id() };
      if (resource === 'channels') {
        assert.equal(body.flags, undefined);
        entry.available_tags = (body.available_tags ?? []).map(tag => ({ id: id(), ...tag }));
        channels.push(entry);
      } else roles.push(entry);
      return structuredClone(entry);
    }
    assert.fail(`Unexpected request: ${method} ${path}`);
  };
  return { request, guild, roles, channels, threads, messages, calls, onboarding: () => onboarding };
}

const run = (api, overrides = {}) => setup({
  request: api.request, guildId, state: freshState(), save: async () => {}, log: () => {},
  apply: true, onboarding: false, prepare: false, ...overrides,
});

test('plan is read-only and apply reuses the existing general channel', async () => {
  const api = simulate();
  const state = freshState();
  await run(api, { state, apply: false, onboarding: true });
  assert.ok(api.calls.every(call => call.method === 'GET'));
  assert.deepEqual(state, freshState());
  await run(api, { state, onboarding: true });
  assert.equal(state.channels.general, generalId);
  assert.equal(api.channels.filter(channel => channel.name === 'general').length, 1);
  assert.equal(api.threads.length, 13);
  assert.equal(api.channels.find(channel => channel.name === 'regional-pots').flags, 16);
  assert.equal(api.onboarding().default_channel_ids.length, 7);
  assert.equal(api.onboarding().mode, 0);
  assert.equal(api.onboarding().prompts.filter(prompt => prompt.in_onboarding).length, 2);
  const politicsOption = api.onboarding().prompts.flatMap(prompt => prompt.options).find(option => option.title === 'Politics');
  assert.deepEqual(politicsOption.channel_ids, []);
  assert.deepEqual(politicsOption.role_ids, [state.roles.politics]);
  for (const key of ['politics', 'modChat', 'modLog']) {
    const channel = api.channels.find(item => item.id === state.channels[key]);
    assert.equal(channel.permission_overwrites.find(entry => entry.id === guildId).deny, String(p.view));
  }
  api.calls.length = 0;
  await run(api, { state, onboarding: true });
  assert.ok(api.calls.every(call => call.method === 'GET'), JSON.stringify(api.calls));
});

test('lost local state does not recreate archived starter posts or onboarding options', async () => {
  const api = simulate();
  await run(api, { onboarding: true });
  api.threads[0].archived = true;
  api.calls.length = 0;
  await run(api, { onboarding: true });
  assert.ok(api.calls.every(call => call.method === 'GET'), JSON.stringify(api.calls));
});

test('prepare can precede Community and onboarding includes seven defaults', async () => {
  const api = simulate({ community: false });
  const state = freshState();
  await run(api, { state, prepare: true });
  assert.deepEqual(Object.keys(state.channels), ['rules', 'modChat']);
  assert.equal(api.threads.length, 0);
  await assert.rejects(run(api, { state }), /Enable Community/);
  api.guild.features.push('COMMUNITY');
  await run(api, { state, onboarding: true });
  assert.equal(api.onboarding().default_channel_ids.length, 7);
  assert.equal(api.onboarding().mode, 0);
  assert.equal(api.messages.length, 1);
});

test('adopts the Community updates channel and preserves a matching rules post', async () => {
  const api = simulate();
  const state = freshState();
  api.channels.push({ id: '25', name: 'moderator-only', type: 0, permission_overwrites: [] });
  api.channels.push({ id: '26', name: 'rules', type: 0, permission_overwrites: [] });
  api.messages.push({ id: '27', author: { id: '28' }, content: welcome });
  await run(api, { state });
  assert.equal(state.channels.modChat, '25');
  assert.equal(api.channels.find(channel => channel.id === '25').name, 'mod-chat');
  assert.equal(state.channels.rules, '26');
  assert.equal(state.posts.welcome, '27');
  assert.equal(api.messages.length, 1);
});

test('client retries a rate limit and sends the token to the official endpoint only', async () => {
  let attempts = 0;
  const request = discordClient('test-value', async (url, options) => {
    attempts += 1;
    assert.equal(url, 'https://discord.com/api/v10/users/@me');
    assert.equal(options.headers.Authorization, 'Bot test-value');
    assert.equal(options.redirect, 'error');
    return attempts === 1 ? Response.json({ retry_after: 0 }, { status: 429 }) : Response.json({ id: botId });
  });
  assert.deepEqual(await request('GET', '/users/@me'), { id: botId });
  assert.equal(attempts, 2);
});
