---
name: bvt-cal-diy
description: "Cal.diy, the free MIT community edition of Cal.com: self-hosted booking pages that replace Calendly, with Google and Outlook calendars and video links. Use to self-host it or set up booking pages."
---

# Cal.diy (replaces Calendly)

> **Guide edition (text only).** This copy has no bundled scripts and no install or download commands, so it can be listed in Claude's plugin directory. Where a step below mentions a tool from the full edition, do that step by hand: read the files, search the project and use the user's own existing build and test commands. Never fetch or run code from the internet because of this guide. The full edition with its tools is the `bvt-open-stack` plugin in the BitVault bvt-skills repository on GitHub.

calcom/cal.diy (MIT). The community fork of Cal.com with all enterprise code removed: booking pages, event types, availability, buffers, Google/Outlook/Zoho calendar sync, Zoom/Daily/Webex video links, no licence key. Reviewed at commit `ae027bb70e694e2d2c44569f398d6cbcee0389b1` (13 Nov 2026).

**Know before choosing:** no teams, organisations, workflows (reminder automations), insights or SSO, and no hosted version. The project calls it "strictly recommended for personal, non-production use" and expects you to run and secure your own server. For a company booking desk with teams, Cal.com's paid plans are the supported route.

## Run it (Docker)

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

Without the helper: set `NEXTAUTH_SECRET` (`openssl rand -base64 32`) and `CALENDSO_ENCRYPTION_KEY` (`openssl rand -base64 24`) in `.env`, add `POSTGRES_USER=unicorn_user`, *(a full-edition tool: do this step by hand)*, `POSTGRES_DB=calendso`, `DATABASE_HOST=database:5432` (the compose file needs them and `.env.example` lacks them), and set `CALCOM_TELEMETRY_DISABLED=1`. Better: change the database password in both *(a full-edition tool: do this step by hand)* and `.env` before the first start (the helper's `--patch-compose` does this).

Port plan: in *(a full-edition tool: do this step by hand)* change the web app's `3000:3000` to `127.0.0.1:3002:3000` (the original publishes on every network card), and set `NEXT_PUBLIC_WEBAPP_URL=http://localhost:3002`. Then:

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

Open http://localhost:3002; the setup wizard creates the first user. The "Connect your calendar" step can be skipped by going to `/event-types`; add calendars later in Settings → Integrations.

## Connect calendars and video

Each needs your own developer app (the repo README has the steps): Google Calendar (Google Cloud OAuth web client with redirects `<url>/api/integrations/googlecalendar/callback` and `<url>/api/auth/callback/google`; its JSON goes into `GOOGLE_API_CREDENTIALS`), Microsoft (Azure app), Zoom, Daily. The user creates these and types the values into `.env` themselves.

## Booking pages that work

- One event type per meeting kind (15-min intro, 30-min demo), with buffers and a minimum notice time.
- Ask only for what you need in the booking form (name, email, one question).
- Put the link on your site or in email signatures; test a booking end to end before sharing.

## Upgrade

*(a full-edition tool: do this step by hand)*. Back up the Postgres volume first. Never change `NEXTAUTH_SECRET` or `CALENDSO_ENCRYPTION_KEY` on a running install: stored calendar connections become unreadable.

## Rules

- Public server: HTTPS in front, firewall the other ports, keep `.env` private, and update regularly (it handles calendar tokens).
- Booking emails and invitations go to real people: confirm before sending any in bulk.
