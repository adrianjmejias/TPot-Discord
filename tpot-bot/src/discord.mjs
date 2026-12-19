import { setTimeout as wait } from 'node:timers/promises';

export const noMentions = { parse: [], replied_user: false };

export function discordClient(token, fetchRequest = fetch) {
  return async function request(method, path, body) {
    const headers = {
      Authorization: `Bot ${token}`,
      'User-Agent': 'DiscordBot (https://discord.com/developers/applications, 0.1.0) TPOT-Tools',
    };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (method !== 'GET') headers['X-Audit-Log-Reason'] = 'TPOT%20Tools%20server%20setup';

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await fetchRequest(`https://discord.com/api/v10${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        redirect: 'error',
        signal: AbortSignal.timeout(20_000),
      });
      if (response.status === 204) return null;
      const data = await response.json().catch(() => ({}));
      if (response.ok) return data;
      if (response.status === 429 && attempt < 4) {
        const seconds = Number(data.retry_after ?? response.headers.get('retry-after') ?? 1);
        if (Number.isFinite(seconds) && seconds >= 0 && seconds <= 60) {
          await wait(Math.ceil(seconds * 1000) + 100);
          continue;
        }
      }
      const detail = data.errors ? ` ${JSON.stringify(data.errors)}` : '';
      throw new Error(`Discord ${method} ${path} returned ${response.status}: ${data.message ?? 'Request failed'}.${detail}`);
    }
  };
}
