---
name: bvt-cap
description: "Cap, the free open-source Loom alternative: screen and camera recording, instant share links, an editor, captions and transcripts, your own storage or server. Use to install, record, share or self-host Cap."
---

# Cap (replaces Loom)

> **Guide edition (text only).** This copy has no bundled scripts and no install or download commands, so it can be listed in Claude's plugin directory. Where a step below mentions a tool from the full edition, do that step by hand: read the files, search the project and use the user's own existing build and test commands. Never fetch or run code from the internet because of this guide. The full edition with its tools is the `bvt-open-stack` plugin in the BitVault bvt-skills repository on GitHub.

CapSoftware/Cap (AGPL-3.0, except the `cap-camera*` and `scap-*` crates, which are MIT). Native desktop app for Windows, macOS and Linux: record screen, camera and microphone; Instant Mode (uploads while recording, link ready when you stop) or Studio Mode (records locally, then edit backgrounds, zooms, trims and captions, and export). Web dashboard with comments, reactions, transcripts, viewer analytics, passwords and custom domains; import from Loom. Reviewed at commit `5a1b9c73a5b63fe6ab349a1c849c579c961f645a` (29 Nov 2026).

## Record (desktop app)

1. Download from https://cap.so/download (the official site of the CapSoftware/Cap project) and sign in, or keep recordings local without sharing.
2. Studio Mode for demos, tutorials and launch videos (polish first); Instant Mode for bug reports and quick updates.
3. Before recording: close private tabs and apps, turn off notifications, and hide passwords, wallet balances, seed phrases, API keys and customer data. Anything on screen ends up in the video and its transcript.
4. Export MP4 for social posts, or share a link (add a password for anything internal).

## Own your storage

- Cap Cloud is the default. To keep files with you: connect your own S3-compatible bucket (AWS S3, Cloudflare R2, Backblaze B2, MinIO, Wasabi) in the dashboard, or keep recordings local.
- Or run your own Cap server (below) and point the desktop app at it in Settings → Cap Server URL.

## Self-host the share server (Docker)

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

**Replace the default secrets before anything faces the internet.** The compose file falls back to example values for `DATABASE_ENCRYPTION_KEY`, `NEXTAUTH_SECRET`, `MEDIA_SERVER_WEBHOOK_SECRET`, `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` and `MINIO_ROOT_PASSWORD`; the helper writes fresh ones into `.env` (or make each with `openssl rand -hex 32`). It also publishes MinIO on ports 9000 and 9001 on every network card: firewall them or bind them to `127.0.0.1`. For a public server set `CAP_URL=https://cap.yourdomain.com` and `S3_PUBLIC_URL=https://s3.yourdomain.com`, put HTTPS in front, and add email (Resend key) and transcription (AssemblyAI key) only if needed; the user types those keys into `.env`.

## Use with Claude

- To study a recording (what it shows, what is said, in any language), give the exported MP4 to BVT Link Lens.
- Share links reach real people: confirm who gets a link, and whether it needs a password, before sending.

## Upgrade

Back up the MySQL and MinIO volumes and `.env`, then *(a full-edition tool: do this step by hand)*, check out the newer reviewed commit, *(a full-edition tool: do this step by hand)*.

## Rules

- Record other people (calls, screens with their messages) only with their knowledge.
- AGPL: using Cap as-is needs nothing; if you change it and run it for others, share your changed source.
