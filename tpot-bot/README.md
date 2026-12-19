# TPOT Tools

TPOT Tools runs automatic scam moderation on **TPot People**. It checks new posts and Discord AutoMod events. When a post meets the scam rules, it bans the account, deletes the matching posts, and records the action in the private `#mod-log`.

- **Members** can use Discord as usual and post ordinary links. TPOT Tools has no command prefix or slash commands.
- **Moderators** can review actions in `#mod-log`.
- **Server owners and developers** can use the terminal commands below to configure a server. These commands require Node.js 22 or later.

The setup commands use Discord's official HTTP API to create categories, text channels, voice channels, forum channels, forum tags, roles, and starter posts. They can also publish Community Onboarding. TPOT Tools records Discord IDs locally so later runs can find the same items. Plan mode shows the proposed changes before you apply them.

## First run

1. Open the [Discord Developer Portal](https://discord.com/developers/applications). Create an application called **TPOT Tools**. Use its bot credential and server installation. Leave the privileged intents off. Use a private bot if only the application owner will install it.
2. Find the application ID and the target Discord server ID. Run `npm run invite -- APPLICATION_ID SERVER_ID` to get the server install link. Open that link in Discord and review its permissions. It requests Manage Channels, Manage Roles, Manage Server for onboarding, and the permissions used to view and post in the setup channels. Keep the bot role above the member-choice roles it must manage. Add Moderator to staff accounts in Discord.
3. Copy `.env.example` to `.env` and set the target server ID. Enter the bot token in the local `.env` file or supply it as an environment variable. Keep the token out of chat and Git. The `.env` file and local state are ignored by Git.
4. Run the preview and plan. Check the server name and ID printed by the plan.

```sh
npm run preview
npm run plan -- --onboarding
```

If Community is still off, run these two commands. Then enable Community in Discord and choose `#rules` for rules and `#mod-chat` for private Community updates.

```sh
npm run plan -- --prepare
npm run apply -- --prepare
```

Run `npm run apply -- --onboarding` to set up the forums and publish Community Onboarding with seven default channels. The entry questions for AI and regional pots are optional. To apply channels and roles by themselves, run `npm run apply`. Set up Rules Screening, the Server Guide, and AutoMod in the Discord settings. The bot can adopt a Community updates channel named `#moderator-only` and rename it to `#mod-chat`.

## Verify

- Run `npm run plan -- --onboarding` again after setup. Check the output for unexpected changes.
- Check that a new member can post in a shared forum after accepting the rules. Test a second account with no staff roles. Give it the Politics role through Channels & Roles, then remove the role and test a direct link to the forum again. Check that it cannot see the private moderator channels.
- To rename a managed channel or role, edit `src/manifest.mjs`. Keep `.tpot-state` so TPOT Tools updates the original item. Run the plan before applying. Existing seed posts are left in place after initial setup so members can keep their replies.
- Use `npm test` to run the local tests. These tests use an in-memory Discord API simulation.

## Scam detection

Discord AutoMod handles the live scam filters. TPOT Tools can also run a separate scam detector. Members can post ordinary links as soon as they can post text. The detector looks for either of these combinations:

- A locally confirmed phishing host with a mint, wallet, Nitro, or account verification solicitation.
- An exact PhishDestroy domain match plus a crypto offer and a wallet request, or a Nitro offer and a Discord login or verification request. One scam signal can also qualify if a new account repeats the pitch with the same listed domain in two channels within 45 seconds during its first ten minutes.
- A wallet request and a mint or airdrop pitch with the same unfamiliar host in two channels within 45 seconds, during the account's first ten minutes in the server. The ten minutes measure activity for this rule. Members can post throughout that time.

The detector checks posts from members and installed bots, and Discord's AutoMod block events. On a match, it bans the account, removes the matched posts that became visible, and logs the member, channel, and reason privately. Staff with moderation permissions, TPOT Tools, webhooks, and system messages are exempt. The private log must be accessible before the detector can apply a ban.

TPOT Tools downloads the curated [PhishDestroy primary feed](https://github.com/phishdestroy/destroylist/wiki/Data-Feeds) at startup and every six hours. It compares host names locally. It sends only a public feed request, so member IDs, messages, and links stay out of that request. It keeps the last valid snapshot for up to seven days if updates fail. When that snapshot expires, the bot can use the staff list and the rule for unfamiliar links.

Add domains that staff have confirmed to the local `phishing-domains.json` file. Use a JSON array of lowercase host names, such as `["scam.example"]`. The bot loads the list at startup. Copy it with the bot to the runtime directory before restarting. Git ignores the local blocklist and the feed cache in `.tpot-state`.

Set `TPOT_MOD_LOG_CHANNEL_ID` and the bot token locally. In the Developer Portal, enable **Message Content Intent** for TPOT Tools. Grant the bot **Ban Members**, **Manage Server** for blocked-message events, and **Manage Messages** in the channels where it should remove visible scam posts. Give it access to view and post in the private moderation log. Keep its role above the member roles it may need to moderate. Run `npm ci` and `npm run watch-spam` on a host that can keep the process running. Test against a separate server before launch. [Discord Gateway intents](https://docs.discord.com/developers/events/gateway#message-content-intent), [Discord ban API](https://docs.discord.com/developers/resources/guild#create-guild-ban)

## Add features after setup

Use TPOT Tools to set up the server. For ongoing features such as moderation, music, and custom commands, Red DiscordBot has built-in modules and supports extensions called cogs. Start with Red and the cogs you need. This keeps upstream updates available. Red uses GPL-3.0. YAGPDB is an MIT-licensed option for self-assignable roles and custom commands. Its self-hosted setup uses PostgreSQL and Redis. [Red features and setup](https://docs.discord.red/en/stable/getting_started.html), [Red source](https://github.com/Cog-Creators/Red-DiscordBot), [YAGPDB source and setup](https://github.com/botlabs-gg/yagpdb)

Source code is available under the [MIT license](./LICENSE).

[Discord bot setup](https://docs.discord.com/developers/quick-start/getting-started), [Discord Onboarding API](https://docs.discord.com/developers/resources/guild#modify-guild-onboarding)
