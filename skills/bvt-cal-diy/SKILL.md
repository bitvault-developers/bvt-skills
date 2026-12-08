---
name: bvt-cal-diy
description: "Cal.diy, the free MIT community edition of Cal.com: self-hosted booking pages that replace Calendly, with Google and Outlook calendars and video links. Use to self-host it or set up booking pages."
---

# Cal.diy (replaces Calendly)

calcom/cal.diy (MIT). The community fork of Cal.com with all enterprise code removed: booking pages, event types, availability, buffers, Google/Outlook/Zoho calendar sync, Zoom/Daily/Webex video links, no licence key. Reviewed at commit `ae027bb70e694e2d2c44569f398d6cbcee0389b1` (13 Nov 2026).

**Know before choosing:** no teams, organisations, workflows (reminder automations), insights or SSO, and no hosted version. The project calls it "strictly recommended for personal, non-production use" and expects you to run and secure your own server. For a company booking desk with teams, Cal.com's paid plans are the supported route.

## Run it (Docker)

```bash
git clone --recursive https://github.com/calcom/cal.diy.git && cd cal.diy
git checkout ae027bb70e694e2d2c44569f398d6cbcee0389b1
cp .env.example .env
python3 <bvt-open-stack>/scripts/stack.py env cal-diy --url http://localhost:3002 --patch-compose
npx web-push generate-vapid-keys      # put the two keys into .env: NEXT_PUBLIC_VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY
```

Without the helper: set `NEXTAUTH_SECRET` (`openssl rand -base64 32`) and `CALENDSO_ENCRYPTION_KEY` (`openssl rand -base64 24`) in `.env`, add `POSTGRES_USER=unicorn_user`, `POSTGRES_PASSWORD=magical_password`, `POSTGRES_DB=calendso`, `DATABASE_HOST=database:5432` (the compose file needs them and `.env.example` lacks them), and set `CALCOM_TELEMETRY_DISABLED=1`. Better: change the database password in both `docker-compose.yml` and `.env` before the first start (the helper's `--patch-compose` does this).

Port plan: in `docker-compose.yml` change the web app's `3000:3000` to `127.0.0.1:3002:3000` (the original publishes on every network card), and set `NEXT_PUBLIC_WEBAPP_URL=http://localhost:3002`. Then:

```bash
docker compose up -d database redis calcom
```

Open http://localhost:3002; the setup wizard creates the first user. The "Connect your calendar" step can be skipped by going to `/event-types`; add calendars later in Settings → Integrations.

## Connect calendars and video

Each needs your own developer app (the repo README has the steps): Google Calendar (Google Cloud OAuth web client with redirects `<url>/api/integrations/googlecalendar/callback` and `<url>/api/auth/callback/google`; its JSON goes into `GOOGLE_API_CREDENTIALS`), Microsoft (Azure app), Zoom, Daily. The user creates these and types the values into `.env` themselves.

## Booking pages that work

- One event type per meeting kind (15-min intro, 30-min demo), with buffers and a minimum notice time.
- Ask only for what you need in the booking form (name, email, one question).
- Put the link on your site or in email signatures; test a booking end to end before sharing.

## Upgrade

`docker compose down && docker compose pull && docker compose up -d`. Back up the Postgres volume first. Never change `NEXTAUTH_SECRET` or `CALENDSO_ENCRYPTION_KEY` on a running install: stored calendar connections become unreadable.

## Rules

- Public server: HTTPS in front, firewall the other ports, keep `.env` private, and update regularly (it handles calendar tokens).
- Booking emails and invitations go to real people: confirm before sending any in bulk.
