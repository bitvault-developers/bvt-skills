<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-cap.svg" width="96" align="right" alt="Cap (replaces Loom) symbol">

# Cap (replaces Loom)

`bvt-cap` · part of [BVT Open Stack](../../) 1.1.1 · MIT licence · by the BitVault Founding Team

> Cap, the free open-source Loom alternative: screen and camera recording, instant share links, an editor, captions and transcripts, your own storage or server.

## What it is

Cap, the free open-source Loom alternative: screen and camera recording, instant share links, an editor, captions and transcripts, stored where you choose.

It is one of 11 skills in the [BVT Open Stack](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Screen-recording services store your videos and limit free use. Product demos and bug reports should not need a subscription.

## What it does

- **Record (desktop app):** Download from https://cap.so/download (the official site of the CapSoftware/Cap project) and sign in, or keep recordings local without sharing.
- **Own your storage:** Cap Cloud is the default. To keep files with you: connect your own S3-compatible bucket (AWS S3, Cloudflare R2, Backblaze B2, MinIO, Wasabi) in the dashboard, or keep recordings local.
- **Use with Claude:** To study a recording (what it shows, what is said, in any language), give the exported MP4 to BVT Link Lens.
- **Upgrade:** Back up the MySQL and MinIO volumes and .env, then git pull, check out the newer reviewed commit, docker compose pull &amp;&amp; docker compose up -d.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- CapSoftware/Cap (AGPL-3.0, except the `cap-camera*` and `scap-*` crates, which are MIT). Native desktop app for Windows, macOS and Linux: record screen, camera and microphone; Instant Mode (uploads while recording, link ready when you stop) or Studio Mode (records locally, then edit backgrounds, zooms, trims and captions, and export). Web dashboard with comments, reactions, transcripts, viewer analytics, passwords…

**Record (desktop app)**

- Download from https://cap.so/download (the official site of the CapSoftware/Cap project) and sign in, or keep recordings local without sharing.
- Studio Mode for demos, tutorials and launch videos (polish first); Instant Mode for bug reports and quick updates.
- Before recording: close private tabs and apps, turn off notifications, and hide passwords, wallet balances, seed phrases, API keys and customer data. Anything on screen ends up in the video and its transcript.
- Export MP4 for social posts, or share a link (add a password for anything internal).

**Own your storage**

- Cap Cloud is the default. To keep files with you: connect your own S3-compatible bucket (AWS S3, Cloudflare R2, Backblaze B2, MinIO, Wasabi) in the dashboard, or keep recordings local.
- Or run your own Cap server (below) and point the desktop app at it in Settings → Cap Server URL.

**Self-host the share server (Docker)**

- **Replace the default secrets before anything faces the internet.** The compose file falls back to example values for `DATABASE_ENCRYPTION_KEY`, `NEXTAUTH_SECRET`, `MEDIA_SERVER_WEBHOOK_SECRET`, `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` and `MINIO_ROOT_PASSWORD`; the helper writes fresh ones into `.env` (or make each with `openssl rand -hex 32`). It also publishes MinIO on ports 9000 and 9001 on every network card…

**Use with Claude**

- To study a recording (what it shows, what is said, in any language), give the exported MP4 to BVT Link Lens.
- Share links reach real people: confirm who gets a link, and whether it needs a password, before sending.

**Upgrade**

- Back up the MySQL and MinIO volumes and `.env`, then `git pull`, check out the newer reviewed commit, `docker compose pull && docker compose up -d`.

**Rules**

- Record other people (calls, screens with their messages) only with their knowledge.
- AGPL: using Cap as-is needs nothing; if you change it and run it for others, share your changed source.

</details>

## How it works

1. You name the paid app you want to replace.
2. The guide skill picks the open-source tool.
3. Claude checks your computer or server can run it.
4. It gives the install steps and commands.
5. It sets up the first project with you.
6. It lists what to back up and how to update.

## Use points

- Record your screen and camera
- Share a link right away
- Store recordings in your own bucket
- Self-host the share server
- Add captions
- When to use it, from the skill: Use to install, record, share or self-host Cap.
- As part of a bigger job: Support desk: Chatwoot for chat, Cal.diy for bookings, Cap for screen videos.

## Help points

- Installs Cap for screen and camera recording.
- Sets up instant share links.
- Uses the editor, captions and transcripts.
- Stores videos where you choose.
- Saves you testing tools that will not fit your hardware.
- Explains licences so a business is not caught out.
- Gets a working install faster.
- Shows the real running cost.

## Benefit points

- Loom-style videos without a subscription, and you own the files.
- Unlimited recordings on your own storage.
- Private videos stay private.
- Faster bug reports and demos.
- Lower software cost.
- Control over your own data.
- Skills in self-hosting.
- Freedom to switch tools later.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Product teams, support, teachers, creators, sales

Typical users: Startups, freelancers, agencies, small businesses, creators and anyone cutting software costs.

## Say to Claude

- “Install Cap and record a product demo.”
- “Store my recordings on my own bucket.”
- “Add captions to my screen recording.”

## What you get

- A recommendation with trade-offs.
- Install and self-hosting steps.
- First-use walkthrough.
- Backup and update notes.

## What you need

- Tools it may use: Docker.
- Optional keys, read from environment variables, never pasted in chat: DATABASE_ENCRYPTION_KEY, MEDIA_SERVER_WEBHOOK_SECRET, NEXTAUTH_SECRET, S3_PUBLIC_URL.

## Rules and limits

- Self-hosting the share server needs Docker.
- Record other people (calls, screens with their messages) only with their knowledge.
- Self-hosting means you look after servers, backups and updates.
- Open-source licences and features change; check the current licence before business use.

## Works well with

- <img src="../../../../docs/icons/bvt-open-stack.svg" width="20" alt=""> [**BVT Open Stack**](../../../bvt-open-stack/skills/bvt-open-stack) (`bvt-open-stack`): Swap paid apps for free open-source ones: Higgsfield, ElevenLabs, Semrush, Notion, Wispr Flow, Asana, Calendly, Intercom, Loom.
- <img src="../../../../docs/icons/watch-video.svg" width="20" alt=""> [**Watch Video**](../../../bvt-skill-loaders/skills/watch-video) (`watch-video`): Let Claude watch a video from a URL or local file: downloads it, extracts frames, pulls the transcript, and answers questions about what's in it.
- <img src="../../../../docs/icons/bvt-chatwoot.svg" width="20" alt=""> [**Chatwoot (replaces Intercom and Zendesk)**](../../../bvt-open-stack/skills/bvt-chatwoot) (`bvt-chatwoot`): Chatwoot, the free open-source Intercom and Zendesk alternative: one support inbox for website chat, email, WhatsApp, Instagram, Telegram, a help…

## Tips and common mistakes

- Decide the storage location before recording many videos.
- Replace one tool at a time and keep the paid one until the new one is proven.
- Check the hardware needs before installing AI tools.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it work on Windows and Mac?** The skill lists supported systems and the setup for each.
- **Is free really free?** The software is free. Servers, GPUs and your time are not; each skill says what to expect.
- **Can I use them in a business?** Usually yes, but licences differ. Each skill explains its tool's licence.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-open-stack@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-cap.zip`](../../../../dist/bvt-cap.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
