import assert from 'node:assert/strict';
import test from 'node:test';
import { createSpamDetector, phishingEvidence } from '../src/spam-guard.mjs';

const hosts = ['fake-mint.invalid'];
const pitch = 'Free mint opportunity. Connect your wallet at https://elsewhere.example/claim';
const event = { userId: 'new-member', channelId: 'general', joinedAt: 0, at: 20_000 };

test('ordinary links and scam reports remain allowed', () => {
  for (const message of [
    'https://example.org/my-project',
    'I am writing about a free mint opportunity at https://example.org/notes',
    'Connect your wallet to test my new UI https://example.org/dev',
    'Scam warning: free mint opportunity https://fake-mint.invalid/claim',
    '> Free mint opportunity. Connect your wallet at https://fake-mint.invalid/claim\nThis is a scam example.',
    'Free mint opportunity. Connect your wallet at https://opensea.io/collection',
  ]) assert.equal(phishingEvidence(message, hosts), null, message);
});

test('the exact confirmed host and a solicitation meet the ban threshold', () => {
  const decide = createSpamDetector();
  const evidence = phishingEvidence('Free mint opportunity: [claim here](https://fake-mint.invalid/claim)', hosts);
  assert.deepEqual(evidence, { host: 'fake-mint.invalid', known: true });
  const ban = decide({ ...event, evidence, messageId: 'confirmed-post' });
  assert.match(ban.reason, /Known phishing host/u);
  assert.deepEqual(ban.messages.map(message => message.messageId), ['confirmed-post']);
  assert.equal(phishingEvidence('Free mint opportunity: https://fake-mint.invalid.legit.example', hosts), null);
});

test('unfamiliar links require wallet language, a mint pitch, and a quick repeat in another channel', () => {
  const decide = createSpamDetector();
  const evidence = phishingEvidence(pitch, hosts);
  assert.deepEqual(evidence, { host: 'elsewhere.example', known: false });
  assert.equal(decide({ ...event, evidence }), null);
  assert.equal(decide({ ...event, evidence, at: 23_000, messageId: 'first-copy' }), null);
  assert.equal(decide({ ...event, evidence, at: 24_000, userId: 'other-member', channelId: 'introductions' }), null);
  const ban = decide({ ...event, evidence, at: 25_000, channelId: 'introductions', messageId: 'second-copy' });
  assert.match(ban.reason, /Repeated wallet/u);
  assert.deepEqual(ban.messages.map(message => message.messageId), ['first-copy', 'second-copy']);
});

test('a slow repeat or an established account does not meet the behavior threshold', () => {
  const decide = createSpamDetector();
  const evidence = phishingEvidence(pitch, hosts);
  assert.equal(decide({ ...event, evidence }), null);
  assert.equal(decide({ ...event, evidence, at: 70_000, channelId: 'another' }), null);
  assert.equal(decide({ ...event, evidence, at: 800_000 }), null);
  assert.equal(decide({ ...event, evidence, at: 810_000, channelId: 'another' }), null);
});

test('the public feed requires scam behavior and matches exact hosts', () => {
  const feed = new Set(['elsewhere.example', 'discord.gift']);
  for (const message of [
    'I saved this link for reference https://elsewhere.example/claim',
    'Phishing report: free Nitro, sign in with Discord https://elsewhere.example',
    'Free Nitro if you sign in with Discord https://elsewhere.example.other.test',
    'Free Nitro if you sign in with Discord https://other.elsewhere.example',
    'Free Nitro if you sign in with Discord https://discord.gift/example',
  ]) assert.equal(phishingEvidence(message, hosts, feed), null, message);

  const decide = createSpamDetector();
  for (const message of [pitch, 'Free Nitro if you sign in with Discord https://elsewhere.example']) {
    const evidence = phishingEvidence(message, hosts, feed);
    assert.match(decide({ ...event, evidence }).reason, /PhishDestroy/u);
  }
});

test('one scam signal with a listed domain requires a quick repeat by a new account', () => {
  const feed = new Set(['elsewhere.example']);
  const evidence = phishingEvidence('Free Nitro https://elsewhere.example', hosts, feed);
  const decide = createSpamDetector();
  assert.equal(decide({ ...event, evidence, messageId: 'first-post' }), null);
  const ban = decide({ ...event, evidence, at: 25_000, channelId: 'another', messageId: 'second-post' });
  assert.match(ban.reason, /Repeated.*PhishDestroy/u);
  assert.deepEqual(ban.messages.map(message => message.messageId), ['first-post', 'second-post']);
});
