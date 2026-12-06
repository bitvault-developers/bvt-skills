<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-cal-diy.svg" width="96" align="right" alt="Cal.diy (replaces Calendly) symbol">

# Cal.diy (replaces Calendly)

`bvt-cal-diy` · part of [BVT Open Stack](../../) 1.1.1 · MIT licence · by the BitVault Founding Team

> Cal.diy, the free MIT community edition of Cal.com: self-hosted booking pages that replace Calendly, with Google and Outlook calendars and video links.

## What it is

Cal.diy, the free MIT community edition of Cal.com: self-hosted booking pages that replace Calendly, with Google and Outlook calendars and video links.

It is one of 11 skills in the [BVT Open Stack](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Booking-page services charge per user for a simple job: let people pick a free time in your calendar.

## What it does

- **Connect calendars and video:** Each needs your own developer app (the repo README has the steps): Google Calendar (Google Cloud OAuth web client with redirects &lt;url&gt;/api/integrations/googlecalendar/callback and &lt;url&gt;/api/auth/callback/google;
- **Booking pages that work:** One event type per meeting kind (15-min intro, 30-min demo), with buffers and a minimum notice time.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- calcom/cal.diy (MIT). The community fork of Cal.com with all enterprise code removed: booking pages, event types, availability, buffers, Google/Outlook/Zoho calendar sync, Zoom/Daily/Webex video links, no licence key. Reviewed at commit `ae027bb70e694e2d2c44569f398d6cbcee0389b1` (13 Nov 2026).
- **Know before choosing:** no teams, organisations, workflows (reminder automations), insights or SSO, and no hosted version. The project calls it "strictly recommended for personal, non-production use" and expects you to run and secure your own server. For a company booking desk with teams, Cal.com's paid plans are the supported route.

**Run it (Docker)**

- Without the helper: set `NEXTAUTH_SECRET` (`openssl rand -base64 32`) and `CALENDSO_ENCRYPTION_KEY` (`openssl rand -base64 24`) in `.env`, add `POSTGRES_USER=unicorn_user`, `POSTGRES_PASSWORD=magical_password`, `POSTGRES_DB=calendso`, `DATABASE_HOST=database:5432` (the compose file needs them and `.env.example` lacks them), and set `CALCOM_TELEMETRY_DISABLED=1`. Better: change the database password in both…
- Port plan: in `docker-compose.yml` change the web app's `3000:3000` to `127.0.0.1:3002:3000` (the original publishes on every network card), and set `NEXT_PUBLIC_WEBAPP_URL=http://localhost:3002`. Then:
- Open http://localhost:3002; the setup wizard creates the first user. The "Connect your calendar" step can be skipped by going to `/event-types`; add calendars later in Settings → Integrations.

**Connect calendars and video**

- Each needs your own developer app (the repo README has the steps): Google Calendar (Google Cloud OAuth web client with redirects `/api/integrations/googlecalendar/callback` and `/api/auth/callback/google`; its JSON goes into `GOOGLE_API_CREDENTIALS`), Microsoft (Azure app), Zoom, Daily. The user creates these and types the values into `.env` themselves.

**Booking pages that work**

- One event type per meeting kind (15-min intro, 30-min demo), with buffers and a minimum notice time.
- Ask only for what you need in the booking form (name, email, one question).
- Put the link on your site or in email signatures; test a booking end to end before sharing.

**Upgrade**

- `docker compose down && docker compose pull && docker compose up -d`. Back up the Postgres volume first. Never change `NEXTAUTH_SECRET` or `CALENDSO_ENCRYPTION_KEY` on a running install: stored calendar connections become unreadable.

**Rules**

- Public server: HTTPS in front, firewall the other ports, keep `.env` private, and update regularly (it handles calendar tokens).
- Booking emails and invitations go to real people: confirm before sending any in bulk.

</details>

## How it works

1. You name the paid app you want to replace.
2. The guide skill picks the open-source tool.
3. Claude checks your computer or server can run it.
4. It gives the install steps and commands.
5. It sets up the first project with you.
6. It lists what to back up and how to update.

## Use points

- Run it with Docker
- Connect Google or Outlook calendar
- Add a video link to bookings
- Make booking pages that work
- Upgrade safely
- When to use it, from the skill: Use to self-host it or set up booking pages.
- As part of a bigger job: Support desk: Chatwoot for chat, Cal.diy for bookings, Cap for screen videos.

## Help points

- Self-hosts a booking page.
- Connects Google and Outlook calendars.
- Adds video meeting links.
- Sets event types, buffers and working hours.
- Saves you testing tools that will not fit your hardware.
- Explains licences so a business is not caught out.
- Gets a working install faster.
- Shows the real running cost.

## Benefit points

- Booking pages with no per-seat fee, on your own server.
- Your own booking page on your own domain.
- No per-user fee.
- Control of guest data.
- Lower software cost.
- Control over your own data.
- Skills in self-hosting.
- Freedom to switch tools later.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Consultants, sales teams, clinics, coaches, support teams

Typical users: Startups, freelancers, agencies, small businesses, creators and anyone cutting software costs.

## Say to Claude

- “Set up a free booking page instead of Calendly.”
- “Set up a self-hosted booking page.”
- “Connect my Google Calendar to Cal.diy.”
- “Create a 30-minute meeting type with a buffer.”

## What you get

- A recommendation with trade-offs.
- Install and self-hosting steps.
- First-use walkthrough.
- Backup and update notes.

## What you need

- Tools it may use: Docker.
- Optional keys, read from environment variables, never pasted in chat: CALENDSO_ENCRYPTION_KEY, NEXTAUTH_SECRET, NEXT_PUBLIC_VAPID_PUBLIC_KEY, NEXT_PUBLIC_WEBAPP_URL, VAPID_PRIVATE_KEY.

## Rules and limits

- Needs a small server and a domain for public booking pages.
- Ask only for what you need in the booking form (name, email, one question).
- docker compose down &amp;&amp; docker compose pull &amp;&amp; docker compose up -d. Back up the Postgres volume first.
- Self-hosting means you look after servers, backups and updates.
- Open-source licences and features change; check the current licence before business use.

## Works well with

- <img src="../../../../docs/icons/bvt-open-stack.svg" width="20" alt=""> [**BVT Open Stack**](../../../bvt-open-stack/skills/bvt-open-stack) (`bvt-open-stack`): Swap paid apps for free open-source ones: Higgsfield, ElevenLabs, Semrush, Notion, Wispr Flow, Asana, Calendly, Intercom, Loom.
- <img src="../../../../docs/icons/bvt-chatwoot.svg" width="20" alt=""> [**Chatwoot (replaces Intercom and Zendesk)**](../../../bvt-open-stack/skills/bvt-chatwoot) (`bvt-chatwoot`): Chatwoot, the free open-source Intercom and Zendesk alternative: one support inbox for website chat, email, WhatsApp, Instagram, Telegram, a help…
- <img src="../../../../docs/icons/bvt-edge-ops.svg" width="20" alt=""> [**Edge / Tunnel Operations**](../../../bvt-chain-ops/skills/bvt-edge-ops) (`bvt-edge-ops`): Exposes and troubleshoots public endpoints (RPC, APIs, websites) through cloudflared tunnels and nginx.

## Tips and common mistakes

- Use a server with backups; bookings are business data.
- Replace one tool at a time and keep the paid one until the new one is proven.
- Check the hardware needs before installing AI tools.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is it the same as Cal.com?** It is the open community edition; the skill explains the differences.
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

In the Claude apps (web, desktop, phone): download [`bvt-cal-diy.zip`](../../../../dist/bvt-cal-diy.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
