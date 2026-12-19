import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';

const feedUrl = 'https://raw.githubusercontent.com/phishdestroy/destroylist/main/list.json';
const maxFeedBytes = 32 * 1024 * 1024;
const maxCacheAge = 7 * 24 * 60 * 60 * 1000;
const hostPattern = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/u;
export const feedRefreshInterval = 6 * 60 * 60 * 1000;

function parseFeed(body) {
  let domains;
  try {
    domains = JSON.parse(body.toString('utf8'));
  } catch {
    throw new Error('The feed contains invalid JSON.');
  }
  if (!Array.isArray(domains) || !domains.length || !domains.every(domain =>
    typeof domain === 'string' && domain.length <= 253 && hostPattern.test(domain))) {
    throw new Error('The feed must be a nonempty array of lowercase host names.');
  }
  return new Set(domains);
}

export function createPhishingFeed({
  cacheFile = new URL('../.tpot-state/phishdestroy.json', import.meta.url),
  fetchFeed = fetch,
  now = Date.now,
} = {}) {
  let domains = new Set();
  let checkedAt = 0;

  function isFresh(timestamp) {
    const age = now() - timestamp;
    return age >= 0 && age < maxCacheAge;
  }

  return {
    has(host) {
      return isFresh(checkedAt) && domains.has(host);
    },

    async restore() {
      const metadata = await stat(cacheFile).catch(error => {
        if (error.code !== 'ENOENT') throw error;
      });
      if (!metadata || !isFresh(Math.floor(metadata.mtimeMs))) return 0;
      if (metadata.size > maxFeedBytes) throw new Error('The cached feed exceeds the size limit.');
      domains = parseFeed(await readFile(cacheFile));
      checkedAt = Math.floor(metadata.mtimeMs);
      return domains.size;
    },

    async refresh() {
      const response = await fetchFeed(feedUrl, { redirect: 'error', signal: AbortSignal.timeout(30_000) });
      if (!response.ok || !response.body) {
        await response.body?.cancel();
        throw new Error(`Feed download returned HTTP ${response.status}.`);
      }

      const chunks = [];
      let bytes = 0;
      for await (const chunk of response.body) {
        bytes += chunk.length;
        if (bytes > maxFeedBytes) throw new Error('The feed exceeds the size limit.');
        chunks.push(chunk);
      }

      const body = Buffer.concat(chunks, bytes);
      const updated = parseFeed(body);
      await mkdir(new URL('.', cacheFile), { recursive: true, mode: 0o700 });
      const stagingFile = new URL(cacheFile);
      stagingFile.pathname += '.tmp';
      await writeFile(stagingFile, body, { mode: 0o600 });
      await rename(stagingFile, cacheFile);
      domains = updated;
      checkedAt = now();
      return domains.size;
    },
  };
}
