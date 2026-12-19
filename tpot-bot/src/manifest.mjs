export const permissions = {
  manageChannels: 1n << 4n,
  manageServer: 1n << 5n,
  view: 1n << 10n,
  send: 1n << 11n,
  read: 1n << 16n,
  manageRoles: 1n << 28n,
  publicThreads: 1n << 35n,
  privateThreads: 1n << 36n,
  sendInThreads: 1n << 38n,
};

export const channelTypes = { text: 0, voice: 2, category: 4, forum: 15 };

export const roles = {
  aiResearch: 'AI & Research',
  agents: 'AI Agents',
  agentTools: 'Agent Tools & Workflows',
  safety: 'AI Safety',
  ethics: 'AI Ethics & Governance',
  eu: 'EU Pot',
  uk: 'UK Pot',
  us: 'US Pot',
  southAmerica: 'South America Pot',
  ea: 'Effective Altruism (EA)',
  rationalist: 'Rationalist',
  postRationalist: 'Post-rationalist',
  politics: 'Politics',
  moderator: 'Moderator',
};

export const categories = {
  start: { name: 'Start here' },
  community: { name: 'Community' },
  topics: { name: 'Topics' },
  regions: { name: 'Regional pots' },
  live: { name: 'Live' },
  staff: { name: 'Staff', access: ['moderator'] },
};

export const channels = {
  rules: { category: 'start', type: 'text', name: 'rules', bootstrap: true, readOnly: true, topic: 'Server rules and how to contact the moderators.' },
  introductions: { category: 'start', type: 'text', name: 'introductions', topic: 'Share what you are thinking about, making, or looking for.' },
  announcements: { category: 'start', type: 'text', name: 'announcements', readOnly: true, topic: 'Server updates and events.' },
  help: { category: 'start', type: 'text', name: 'help-and-feedback', topic: 'Ask for help with Discord or suggest server changes.' },
  general: { category: 'community', type: 'text', name: 'general', bootstrap: true, topic: 'Quick questions and conversation. Start a thread for a separate discussion.' },
  ideas: { category: 'community', type: 'forum', name: 'ideas', topic: 'Questions, essays, and reading discussions. Give each post one clear subject.', tags: ['EA', 'Rationalism', 'Post-rationalism', 'Reading Group', 'Open Question', 'Culture & Society'] },
  projects: { category: 'community', type: 'forum', name: 'projects', gallery: true, topic: 'Share work, ask for feedback, or find collaborators. All kinds of projects are welcome.', tags: ['Demo', 'Feedback', 'Collaborators', 'Build Log', 'Creative Work', 'Open Source'] },
  ai: { category: 'topics', type: 'forum', name: 'ai', topic: 'Discuss AI research, agent design, tools, and workflows.', tags: ['Models & Research', 'Agent Design', 'Agent Tools', 'Workflows', 'Learning Resources'] },
  safety: { category: 'topics', type: 'forum', name: 'ai-safety-ethics', topic: 'Discuss technical safety, evaluations, AI ethics, and governance.', tags: ['Technical Safety', 'Evaluations', 'Ethics', 'Governance', 'Labor & Society'] },
  politics: { category: 'topics', type: 'forum', name: 'politics', access: ['politics', 'moderator'], topic: 'Discuss one political question per post. Share your sources and state which jurisdiction you mean.', tags: ['Policy', 'Elections', 'Institutions'] },
  regions: { category: 'regions', type: 'forum', name: 'regional-pots', requireTag: true, previousName: 'regional-pods', topic: 'Find a regional pot, share an existing group, or arrange a meetup. Use a region tag.', tags: ['EU', 'UK', 'US', 'South America', 'Other Regions', 'Online'] },
  events: { category: 'live', type: 'forum', name: 'events-and-notes', topic: 'Post the agenda and RSVP link before an event. Add notes and replies to the same post.', tags: ['Demo', 'Co-work', 'Reading Group', 'Meetup', 'Weekly Digest'] },
  lounge: { category: 'live', type: 'voice', name: 'Lounge' },
  cowork: { category: 'live', type: 'voice', name: 'Co-work', userLimit: 12 },
  modChat: { category: 'staff', type: 'text', name: 'mod-chat', previousName: 'moderator-only', bootstrap: true, topic: 'Private moderator coordination and Discord Community updates.' },
  modLog: { category: 'staff', type: 'text', name: 'mod-log', topic: 'Private AutoMod alerts and incident notes.' },
};

export const defaults = ['rules', 'introductions', 'general', 'ideas', 'projects', 'announcements', 'help'];

export const prompts = [
  { title: 'Which AI topics do you want to follow?', onJoin: true, options: [
    { role: 'aiResearch', channels: ['ai'] },
    { role: 'agents', channels: ['ai'] },
    { role: 'agentTools', channels: ['ai'] },
    { role: 'safety', channels: ['safety'] },
    { role: 'ethics', channels: ['safety'] },
  ] },
  { title: 'Which regional pots do you want to follow?', previousTitle: 'Which regional pods do you want to follow?', onJoin: true, options: [
    { role: 'eu', channels: ['regions'] },
    { role: 'uk', channels: ['regions'] },
    { role: 'us', channels: ['regions'] },
    { role: 'southAmerica', channels: ['regions'] },
    { title: 'Other regions and online', channels: ['regions'] },
  ] },
  { title: 'Which labels do you want on your profile?', options: [
    { role: 'ea' }, { role: 'rationalist' }, { role: 'postRationalist' },
  ] },
  { title: 'How else do you want to take part?', options: [
    { title: 'Events & Notes', channels: ['events'] },
    { title: 'Drop-in Voice', channels: ['lounge'] },
    { title: 'Co-working', channels: ['cowork'] },
    { role: 'politics' },
  ] },
];

export const welcome = [
  '**Welcome to TPOT People**',
  '',
  'Introduce yourself with one thing you are thinking about or making. Use **Channels & Roles** to add topics, regional pots, and events.',
  '',
  '1. Discuss ideas without attacking people.',
  '2. Share context and sources when they help others understand your post.',
  '3. Get consent before you share private details, messages, or recordings.',
  '4. Keep unsolicited pitches out of direct messages.',
  '',
  'Contact a Moderator privately if you need help or want to report a problem.',
].join('\n');

export const posts = [
  { key: 'ideas-ea', channel: 'ideas', title: 'Effective altruism reading and discussion', tags: ['EA'], text: 'What have you read or tried that changed how you think about helping others? Share a link and one question.' },
  { key: 'ideas-rat', channel: 'ideas', title: 'Rationalist ideas and practice', tags: ['Rationalism'], text: 'Share a technique, an argument, or an experience. What did you expect, and what happened?' },
  { key: 'ideas-postrat', channel: 'ideas', title: 'Post-rationalist reading and discussion', tags: ['Post-rationalism'], text: 'What are you reading or trying? Tell us what interested you and what you want to discuss.' },
  { key: 'projects-feedback', channel: 'projects', title: 'What are you making this month?', tags: ['Feedback'], text: 'Share what you are making, how far you have got, and what feedback would help. Code, writing, art, and community projects are welcome.' },
  { key: 'ai-agents', channel: 'ai', title: 'What have you learned from building with agents?', tags: ['Agent Design'], text: 'Describe what you tested, what worked, and what surprised you. Share a link if readers can try it.' },
  { key: 'ai-evals', channel: 'safety', title: 'What does your AI evaluation measure?', tags: ['Evaluations'], text: 'Share an evaluation or paper. Name one thing it measures and one thing you still want to learn.' },
  { key: 'ai-governance', channel: 'safety', title: 'AI governance reading and discussion', tags: ['Governance'], text: 'Share a source and a question about an AI policy, institution, or decision.' },
  { key: 'politics-guide', channel: 'politics', title: 'How to start a politics discussion', tags: ['Policy'], text: 'Use one question per post. Name the country or jurisdiction, link to evidence, and keep replies on topic. Contact a Moderator privately if you need help.' },
  ...[['EU', 'eu'], ['UK', 'uk'], ['US', 'us'], ['South America', 'south-america']].map(([region, key]) => ({
    key: `region-${key}`, channel: 'regions', title: `${region} Pot`, previousTitle: `${region} Pod`, tags: [region],
    text: 'Share your city or time zone if you want. Link to existing local groups and suggest a time for an online call or public meetup.',
  })),
  { key: 'events-guide', channel: 'events', title: 'Host a demo, reading group, or co-work session', tags: ['Co-work'], text: 'Start a post with the agenda, duration, host, and Discord event link. Invite questions before the call. Afterward, add three points, links, and a question to the same post.' },
];
