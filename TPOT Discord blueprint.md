# TPOT Discord launch blueprint

Use one invite-only Community server with **seven default channels, optional forums, and live events with written follow-up**. Keep common spaces for ideas and projects. Give members separate choices for interests, regions, and schools of thought. A person can use all three at once.

[Open the server map](./TPOT%20Discord%20map.png)

## What to create

| Category | Channel | Type | Initial visibility | Purpose |
| --- | --- | --- | --- | --- |
| Start here | `#rules` | Read-only text | Default | Rules, private moderator contact, and a link to Channels & Roles. |
| Start here | `#introductions` | Text | Default | Ask what the member is thinking about, making, or looking for. Keep names, location, and an X handle optional. |
| Start here | `#announcements` | Read-only text | Default | Server updates and events. |
| Start here | `#help-and-feedback` | Text | Default | Ask a question about the server or suggest a change. |
| Community | `#general` | Text | Default | Quick conversation and questions. Pin a link to the latest weekly digest. |
| Community | `#ideas` | Forum, List View | Default | Questions, essays, reading discussions, and arguments that need time. |
| Community | `#projects` | Forum, Gallery View | Default | Demos, feedback, collaborators, and build logs. Accept code, writing, art, research, and community projects. |
| Topics | `#ai` | Forum, List View | Optional | AI research, models, agents, integrations, and workflows. |
| Topics | `#ai-safety-ethics` | Forum, List View | Optional | Evaluations, technical safety, ethics, labor and society, and AI governance. |
| Topics | `#politics` | Forum, List View | Politics role | General politics and public policy. Put AI-specific policy in the AI safety and ethics forum. |
| Regions | `#regional-pots` | Forum, List View | Optional | Regional posts, city groups, existing community links, and meetups. |
| Live | `#events-and-notes` | Forum, List View | Optional | Event agendas, questions, notes, links, and the weekly digest. |
| Live | `Lounge` | Voice | Optional | Drop-in conversation and small group discussions. |
| Live | `Co-work` | Voice | Optional | Quiet work sessions and small group demos with screen sharing. |
| Staff | `#mod-chat` | Private text | Moderator and owner | Moderation coordination and official Discord Community updates. |
| Staff | `#mod-log` | Private text | Moderator and owner | AutoMod alerts and incident notes. |

Vibecamp's history describes local Office Hours meetups and Fractal NYC's mix of classes, coliving, and coding. The TPOT directory lists art, projects, discussions, and several Discord servers. Its members already use different formats and places to meet. Use a regional directory to link to existing groups, and run shared activities that can bring people from those groups together. Office Hours lists Amsterdam, London, and US cities. LessWrong lists adjacent groups in Buenos Aires and São Paulo. Confirm who runs the proposed pots during the pilot. [Vibecamp history](https://vibe.camp/history/), [TPOT directory](https://strangestloop.io/a-tpot-directory), [Office Hours directory](https://www.officehours.lol/), [LessWrong local groups](https://www.lesswrong.com/allgroups)

## How members select groups

Give new members a brief Server Guide. Ask them to read the rules, introduce themselves, and find one project to follow. Show the AI and regional pot questions during entry. Put the other choices under **Channels & Roles → Customize**. Allow members to skip questions and select several answers. [Server Guide](https://support.discord.com/hc/en-us/articles/13497665141655-Server-Guide-FAQ), [Community Onboarding](https://support.discord.com/hc/en-us/articles/11074987197975-Community-Onboarding-FAQ)

| Question | Choices | Action |
| --- | --- | --- |
| Which AI topics do you want to follow? | `AI & Research`, `AI Agents`, `Agent Tools & Workflows` | Add the role for each choice and show `#ai`. |
| Same question | `AI Safety`, `AI Ethics & Governance` | Add the role for each choice and show `#ai-safety-ethics`. |
| Which regional pots do you want to follow? | `EU Pot`, `UK Pot`, `US Pot`, `South America Pot` | Add the role for each choice and show `#regional-pots`. |
| Same question | `Other regions and online` | Show `#regional-pots`. Use this for members outside the four launch regions and for online groups. |
| Which labels do you want on your profile? | `Effective Altruism (EA)`, `Rationalist`, `Post-rationalist` | Add the selected profile roles. The related discussions are open to everyone in `#ideas`. |
| How else do you want to take part? | `Events & Notes`, `Drop-in Voice`, `Co-working`, `Politics` | Show the relevant forum or voice channel. The Politics choice also grants its access role. |

Give topic, region, and profile roles zero added server permissions. Keep them out of the separate role groups in the member list. Tell members that other people can see these roles on their server profile. A role can add a forum to a member's list. Forum tags then help the member find posts. Discord lets members follow each post for updates. Channels that a member can view are also available through **Browse Channels**. For politics, deny **View Channel** to `@everyone` and allow it for `Politics` and `Moderator`. Only staff should be able to see the two private channels. [Discord permissions](https://support.discord.com/hc/en-us/articles/206029707-Setting-Up-Permissions-FAQ), [Community Onboarding](https://support.discord.com/hc/en-us/articles/11074987197975-Community-Onboarding-FAQ), [Forum Channels](https://support.discord.com/hc/en-us/articles/6208479917079-Forum-Channels-FAQ)

Use standard Community Onboarding with seven default channels, five writable. The live Discord setup showed that Advanced Mode counts channels guaranteed by required questions. The standard setup lets members skip every question. Preview the guide and channel list before sending invites. [Discord Onboarding modes](https://docs.discord.com/developers/resources/guild#onboarding-mode), [Community Onboarding](https://support.discord.com/hc/en-us/articles/11074987197975-Community-Onboarding-FAQ)

## How to use each Discord tool

| Tool | Use in TPOT |
| --- | --- |
| Text channel | Use for introductions and conversation that can move quickly. Start a public thread when one message leads to a separate short discussion. Give the thread a title people can search for. |
| Forum post | Use for anything members should be able to find next week. Start one post per question, project, event, or local group. Use forum tags that help people choose what to read. Discord allows one pinned post per forum, so use it as an index or a guide. |
| Voice channel | Use Lounge for unplanned chats and groups that need an open microphone. Use Co-work for small scheduled sessions, with microphones muted during quiet work. Participants can share an application window and use the voice channel's text chat. Keep important links and notes in the forum post. |
| Stage channel | Add one when a host needs to control who speaks during an interview, panel, or demo. Set up a Stage moderator and have someone watch audience questions in text. Keep weekly small-group sessions in ordinary voice channels. |
| Scheduled Event | Use for reading groups, demos, co-working, and real-world meetups. The event gives members an RSVP and an alert when it starts. Use an external event for a meetup. Pair the event with a forum post for the agenda and follow-up. |
| Poll | Use for choices such as the next reading or a preferred time slot. Ask hosts to read the discussion before they act on the result. |
| Activity or app | Try a shared drawing, game, or watch session when a member volunteers to host it. Keep bot and app access narrow. The core layout works with Discord's own tools. |
| Announcement channel | Add Discord's special Announcement channel when partner servers want to follow and publish TPOT updates in their own channels. For members of this server, the weekly digest can start in a forum post. |
| Server Guide, Rules Screening, and AutoMod | Guide new members to their first action. Require them to accept the rules before they post. Alert staff about spam or mass mentions, set default notifications to mentions only, and give members a private way to report problems. |

[Text and voice chat](https://support.discord.com/hc/en-us/articles/4412085582359-Text-Channels-Text-Chat-In-Voice-Channels), [Threads](https://support.discord.com/hc/en-us/articles/4403205878423-Threads-FAQ), [Forum Channels](https://support.discord.com/hc/en-us/articles/6208479917079-Forum-Channels-FAQ), [Screen sharing](https://support.discord.com/hc/en-us/articles/360040816151-Go-Live-and-Screen-Share), [Stage Channels](https://support.discord.com/hc/en-us/articles/1500005513722-Stage-Channels-FAQ), [Scheduled Events](https://support.discord.com/hc/en-us/articles/4409494125719-Scheduled-Events), [Polls](https://support.discord.com/hc/en-us/articles/22163184112407-Polls-FAQ), [Apps](https://support.discord.com/hc/en-us/articles/21334461140375-Using-Apps-on-Discord), [Announcement Channels](https://support.discord.com/hc/en-us/articles/360032008192-Announcement-Channel-FAQ), [Rules Screening](https://support.discord.com/hc/en-us/articles/1500000466882-Rules-Screening-FAQ), [AutoMod](https://support.discord.com/hc/en-us/articles/4421269296535-AutoMod-FAQ)

### First forum tags and posts

| Forum | Tags | First posts |
| --- | --- | --- |
| `#ideas` | EA, Rationalism, Post-rationalism, Reading Group, Open Question, Culture & Society | One reading and discussion thread for each school of thought. Invite questions and critical readings. Add a post on a topic outside AI. |
| `#projects` | Demo, Feedback, Collaborators, Build Log, Creative Work, Open Source | Seed a software demo and a creative or community project. Ask authors to say what they tried and what help they want. |
| `#ai` | Models & Research, Agent Design, Agent Tools, Workflows, Learning Resources | Seed an agent project with a specific question and one research discussion. |
| `#ai-safety-ethics` | Technical Safety, Evaluations, Ethics, Governance, Labor & Society | Seed a technical question and an ethics or governance question with source links. |
| `#politics` | Policy, Elections, Institutions | Seed one question with a source. Add the jurisdiction to titles when it matters. Pin posting rules. |
| `#regional-pots` | EU, UK, US, South America, Other Regions, Online | Seed one welcome post for each named pot. Pin an index with links to city posts and existing groups. Use a city name in the title to keep the tag list small. |
| `#events-and-notes` | Demo, Co-work, Reading Group, Meetup, Weekly Digest | Seed a first demo and a reading group or co-working session. Create one post for each event and put the notes in that post. |

Let members write local discussions in their own language. Ask for a short English summary when the event is open to the whole server. Keep home addresses and private contact details out of forum posts. Check permissions with a fresh account. **Send Messages** creates a forum post. **Send Messages in Threads** allows replies. [Forum tags and layouts](https://support.discord.com/hc/en-us/articles/6208479917079-Forum-Channels-FAQ), [Discord thread permissions](https://docs.discord.com/developers/topics/threads#permissions)

### A live event that also works in text

1. Before the event, start a forum post with the subject, local time, duration, format, host, RSVP link, and reading or demo links. Invite questions in the post. For an in-person meetup, use `#regional-pots` as the main post and link to it from the event.
2. In voice, let people listen, speak, share a screen, or ask in text. Have a host read the text questions. Offer a short breakout when an open room becomes too large. A host can create a voice channel for that session.
3. Within a day, put three points, relevant links, and an open question in the same forum post. Ask permission before recording or sharing a participant's words outside the server.
4. Each week, update the digest with active discussions, projects that need help, and the next events. Keep pings optional. Try a weekday time and a weekend time during the pilot. If a region cannot join either, invite a local host to try a time that works there.

## What the 20 fictional interviews showed

Twenty independent GPT-6 Luna subagents ran at extra-high reasoning. Each represented one fictional person with a name, age, country of origin, current city, interests, hobbies, and stated habits. The panel included builders, people new to TPOT, readers who rarely post, local hosts, moderators, and people with different schedules or access needs. Each read three text concepts in a varied order and described in their own words whether they would join and return during the first month. The [interview table](./TPOT%20persona%20interviews.tsv) includes all 60 intent responses and summaries of the feature requests and deal breakers.

| Concept | What the persona saw | Mean intent score, out of 5 | Range across the six anchor sets |
| --- | --- | ---: | ---: |
| A. Shared rooms | A common chat and forums for ideas and projects. Choose optional forums and search regional tags. | 3.29 | 3.07–3.48 |
| B. Topic rooms | Separate text and voice rooms for each major interest or region, with a shared lobby. Choose rooms during entry. | 3.11 | 2.64–3.33 |
| C. Activities | A shared lobby and project forum, with regular reading, co-working, and demos. Each event has a separate post. | 3.31 | 3.09–3.57 |

The unrounded scores for A and C differ by about 0.01 on the five-point scale. The scores changed much more when the script used different sets of scoring statements. The proposed server combines A and C. Some personas preferred focused topic rooms, especially for AI safety and small recurring groups. Keep focused forums in the plan and test demand for dedicated rooms during the pilot.

The strongest design inputs came from the text responses. Give people a way to take part after events, show when there is an active discussion, and keep the general chat optional for discovery. Several personas wanted written summaries or a digest. Some wanted regular small calls, and others needed a text route because of time, hearing, or mobile data. Requests for privacy included voluntary location and handle sharing, control over direct messages, private reports, and clear moderation reasons.

This adapts Maier et al.'s **semantic similarity rating** method. The [scoring script](./Score%20TPOT%20interviews.swift) embeds each answer and six sets of five intent statements with the macOS English sentence model. For each set, it computes cosine similarities, subtracts the lowest similarity, and normalizes the rest into a distribution over ratings 1–5. It averages the distributions across the six sets and 20 answers per concept. It uses a different embedding model and a new question about first-month use. The paper tested against human consumer surveys. The TPOT run uses one model family, invented personas, and text descriptions. It has no human comparison data. Treat the result as a set of hypotheses for an invite-only pilot. [Maier et al., section 3 and appendix A.4.3](https://arxiv.org/abs/2510.08338v3), [Apple sentence embeddings](https://developer.apple.com/documentation/naturallanguage/nlembedding/sentenceembedding(for:))

## Pilot and channel growth

- Invite 20–40 real members for four weeks. Include non-AI builders, people who mainly read, and organizers from different regions. Ask a host to answer first introductions and project posts within a day. Research on online discussion groups found that getting a first reply was associated with posting again. [Joyce and Kraut, 2006](https://academic.oup.com/jcmc/article/11/3/723/4617705)
- Ask five pilot members to open Discord on their phone, find a project that needs help, locate a regional group, and find notes from a missed event. Observe where they have to ask for help. Also test joining, adding and removing an optional channel, and opening a direct politics or staff link as a member without those roles.
- Track first posts that receive a reply within a day, distinct contributors by forum or region, and follow-up replies to event notes. Publish a few conduct rules close to sensitive discussions and make mod contact clear. Experimental research found that displaying rules during online science discussions increased newcomer participation and compliance. [Matias, 2019](https://doi.org/10.1073/pnas.1813486116)
- As a pilot rule, give a topic or pot its own channel when it has at least five distinct contributors in four weeks, activity in three of those weeks, and a host. Give the channel one clear purpose. If an existing group wants to host a first session, use a scheduled event and post before creating a permanent room.

## Codex setup path

1. The server owner creates a server in Discord, enables Community, and installs a dedicated setup bot. Use `#rules` for rules and `#mod-chat` for official Community updates. Discord removed app-based server creation in 2025. [Discord change log](https://docs.discord.com/developers/change-log#deprecating-guild-creation-by-apps), [Enabling Community](https://support.discord.com/hc/en-us/articles/360047132851-Enabling-Your-Community-Server)
2. Use a configuration file and a small bot API script to preview and apply categories, channels, roles, forum tags, and starter posts. Store Discord IDs to prevent duplicate creation on a repeat run. Grant **Manage Channels** and **Manage Roles**, and **Manage Server** if the script will configure onboarding. The owner assigns staff permissions. Configure the Server Guide and Rules Screening in the desktop app. [Discord server administration API](https://docs.discord.com/developers/platform/server-and-channel-management), [Onboarding API](https://docs.discord.com/developers/resources/guild#modify-guild-onboarding), [Server Guide](https://support.discord.com/hc/en-us/articles/13497665141655-Server-Guide-FAQ)
3. The Community features, channels, roles, onboarding, tags, and starter posts are live. Use the [TPOT Tools setup guide](./tpot-bot/README.md) to connect the prepared bot to the server. The bot uses the official API. Bot installation and the credential are pending. Discord created the private `#moderator-only` channel during Community activation. The bot can adopt this channel as `#mod-chat` and keep the existing Community updates destination.
