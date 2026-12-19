import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { createPhishingFeed } from '../src/phishing-feed.mjs';

test('refresh, restore and expiry use the last valid public feed', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'tpot-feed-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const cacheFile = pathToFileURL(join(directory, 'phishdestroy.json'));
  let time = Date.now();
  let response = () => Response.json(['first.example']);
  const options = {
    cacheFile,
    now: () => time,
    fetchFeed: async (address, request) => {
      assert.equal(address, 'https://raw.githubusercontent.com/phishdestroy/destroylist/main/list.json');
      assert.equal(request.redirect, 'error');
      assert.equal(request.headers, undefined);
      return response();
    },
  };
  const feed = createPhishingFeed(options);
  assert.equal(await feed.restore(), 0);
  assert.equal(await feed.refresh(), 1);
  assert.equal(feed.has('first.example'), true);

  response = () => Response.json(['https://untrusted.example']);
  await assert.rejects(feed.refresh(), /host names/u);
  response = () => new Response(null, { status: 503 });
  await assert.rejects(feed.refresh(), /503/u);
  assert.equal(feed.has('first.example'), true);

  time = Date.now();
  const restarted = createPhishingFeed(options);
  assert.equal(await restarted.restore(), 1);
  assert.equal(restarted.has('first.example'), true);

  response = () => Response.json(['replacement.example']);
  assert.equal(await feed.refresh(), 1);
  assert.equal(feed.has('first.example'), false);
  assert.equal(feed.has('replacement.example'), true);

  time += 8 * 24 * 60 * 60 * 1000;
  assert.equal(await createPhishingFeed(options).restore(), 0);
  assert.equal(feed.has('replacement.example'), false);
});
