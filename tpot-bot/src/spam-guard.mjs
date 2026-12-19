const repeatWindowMs = 45 * 1000;
const recentJoinWindowMs = 10 * 60 * 1000;
const bait = /\b(?:free mint(?:ing)?|claim (?:your|the) (?:free )?(?:airdrop|reward|nft)|airdrop is live|mint here|claim now)\b/iu;
const walletRequest = /\b(?:(?:connect|verify|link) (?:your|a) (?:crypto )?wallet|sign (?:a|the|this) (?:transaction|message))\b/iu;
const nitroOffer = /\b(?:free (?:discord )?nitro|(?:claim|redeem) (?:your|the) (?:free )?(?:discord )?nitro|nitro (?:gift|giveaway))\b/iu;
const accountRequest = /\b(?:(?:log[ -]?in|sign[ -]?in) with discord|scan (?:a|the|this) qr code|verify your (?:discord )?account)\b/iu;
const link = /(?:https?:\/\/|www\.)[^\s<>()[\]]+/giu;
const serviceHosts = ['discord.com', 'discord.gg', 'discord.gift', 'discord.gifts', 'opensea.io'];

function matchesHost(value, root) {
  return value === root || value.endsWith(`.${root}`);
}

export function phishingEvidence(content, blockedHosts, feed) {
  const text = content.normalize('NFKC')
    .replace(/```[\s\S]*?```/gu, '')
    .replace(/^\s*>[^\r\n]*/gmu, '')
    .replace(/\s+/gu, ' ')
    .trim();
  if (/^(?:scam alert|scam warning|scam report|phishing warning|phishing report|reporting a scam|do not click|don’t click|don't click)\b/iu.test(text)) return null;

  const hasBait = bait.test(text);
  const hasWalletRequest = walletRequest.test(text);
  const hasNitroOffer = nitroOffer.test(text);
  const hasAccountRequest = accountRequest.test(text);
  if (!hasBait && !hasWalletRequest && !hasNitroOffer && !hasAccountRequest) return null;

  const hosts = Array.from(text.matchAll(link), ([value]) => {
    const address = value.replace(/[.,!?;:]+$/u, '');
    const parsed = URL.parse(/^https?:\/\//iu.test(address) ? address : `https://${address}`);
    return parsed?.hostname.replace(/\.$/u, '');
  }).filter(Boolean);

  const known = hosts.find(host => blockedHosts.some(root => matchesHost(host, root)));
  if (known) return { host: known, known: true };

  const externalHosts = hosts.filter(host => !serviceHosts.some(root => matchesHost(host, root)));
  const listed = externalHosts.find(host => feed?.has(host));
  const cryptoSolicitation = hasBait && hasWalletRequest;
  const discordSolicitation = hasNitroOffer && hasAccountRequest;
  if (listed) return { host: listed, known: cryptoSolicitation || discordSolicitation, fromFeed: true };

  const unfamiliar = externalHosts[0];
  return cryptoSolicitation && unfamiliar ? { host: unfamiliar, known: false } : null;
}

export function createSpamDetector() {
  const firstSeen = new Map();

  return function decide({ evidence, userId, channelId, messageId, joinedAt, at }) {
    if (!evidence || !Number.isFinite(at)) return null;
    const current = { channelId, messageId, at };
    if (evidence.known) return {
      reason: evidence.fromFeed ? 'PhishDestroy-listed domain in a wallet or Discord login scam pitch' : 'Known phishing host in a scam solicitation',
      messages: [current],
    };
    if (!Number.isFinite(joinedAt) || at < joinedAt || at - joinedAt > recentJoinWindowMs) return null;

    for (const [key, record] of firstSeen) {
      if (at - record.at > repeatWindowMs) firstSeen.delete(key);
    }

    const key = `${userId}:${evidence.host}`;
    const previous = firstSeen.get(key);
    if (previous && at < previous.at) return null;
    firstSeen.delete(key);
    if (previous && previous.channelId !== channelId && at - previous.at <= repeatWindowMs) {
      return {
        reason: evidence.fromFeed
          ? 'Repeated scam solicitations with the same PhishDestroy-listed domain in different channels'
          : 'Repeated wallet and mint solicitations with the same unfamiliar link in different channels',
        messages: [previous, current],
      };
    }
    firstSeen.set(key, current);
    return null;
  };
}
