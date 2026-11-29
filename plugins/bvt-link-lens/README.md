# BVT Link Lens

A Claude plugin that studies one social media post for you. Paste the link to a post, image or video, and Claude opens it, looks at the pictures, reads the caption, listens for the words, and writes a full description as a PDF report.

## What it does
- **Works with many platforms:** Instagram, Facebook, WhatsApp Channels, YouTube, TikTok, X, Threads, LinkedIn, Reddit, Pinterest, Snapchat, Telegram and more.
- **Watches the video:** picks the key frames, lays them out with their times, and looks at each one.
- **Reads the words:** the caption, hashtags, text on screen, and what is said (from the platform's captions or speech-to-text, in many languages).
- **Studies the hook:** the first three seconds get their own frames, plus cuts per minute and speaking speed.
- **Writes the report:** at-a-glance cards, summary, scene-by-scene timeline, hook and structure, style and editing, message and audience, reach, comment themes, an ad-label check, things to verify, an accessibility description, and what could not be read.
- **Makes a PDF** you can keep, print or share: tagged for screen readers, with bookmarks and a QR code back to the post. Hindi, Arabic, Chinese and other scripts print correctly. Markdown and a timeline CSV are available too.

## Install

```text
/plugin install bvt-link-lens --marketplace bitvault-developers/bvt-skills
```

Or download `bvt-link-lens.zip` from the [`dist`](../../dist) folder and upload it where you add skills in Claude's settings.

## How to use it
Paste a link and ask:

> Study this post and make the PDF: https://www.tiktok.com/@nasa/video/7676868860749827342

For a private WhatsApp chat, or anything with no public link, attach the photo, video or a screen recording instead.

## How it gets the post
It tries these in order and stops when it has the pictures:

1. **Official routes with no login:** the Bluesky public API, a Mastodon server's public API and Telegram's public post page.
2. **Direct:** public details and media with [yt-dlp](https://github.com/yt-dlp/yt-dlp) and [gallery-dl](https://github.com/mikf/gallery-dl), then the page's own tags.
3. **Browser:** opens the link in your own browser (with Claude's browser tools) and captures the video frame by frame.
4. **Web tools:** a web fetch or a connected scraper for the caption and a screenshot.
5. **Your file:** you attach the video or image.

When a site refuses the request, the engine says why in plain words and which route to try next.

## What works where (tested 29 November 2026)

| Platform | From a cloud server |
|---|---|
| TikTok, Facebook, X, LinkedIn video posts | Full video and details |
| Bluesky, Mastodon, Telegram public posts | Text, pictures, counts through official routes |
| Instagram | Sometimes limited; the engine retries once, then the browser route fills in |
| YouTube | Details, comments, chapters and captions work; the video file is refused, so frames come from the browser route |
| Reddit | Refused since May 2026; browser route only |
| WhatsApp | Channel pages show only the channel's name and description; chats, groups and Status have no link, so attach the file |

Sites that refuse cloud servers usually accept a home connection, so running the plugin in Claude Code on your own computer makes the direct route work more often.

## Commands in the engine

`scripts/lens.py` has: `doctor` (checks tools, fonts and which sites this machine can reach), `identify`, `fetch`, `add`, `study` (`--detail quick|standard|deep`, `--stt small|turbo|base|off`, `--lang hi`), `pdf` and `export --format md|csv`. Tests: `python3 -m unittest discover -s tests` from the plugin folder.

## What it needs
- Python 3.9+, ffmpeg and Pillow. yt-dlp, gallery-dl, faster-whisper and segno are installed on first use when the network allows. For YouTube, yt-dlp also needs Deno or Node 22+.
- A PDF engine: Chromium (through Playwright or an installed Chrome), WeasyPrint or wkhtmltopdf.

## Limits and rules
- It studies public posts, or posts you can open with your own sign-in. It stops at sign-in walls, private accounts and CAPTCHAs, and never asks for a password.
- It only looks. It never likes, follows, comments or messages.
- It describes people by what is visible and never works out who someone is from a face.
- Pictures of real people stay out of the PDF unless the post is your own. The report describes the post; it is not a copy of it, and the downloaded file is deleted afterwards.
- Claude cannot hear music or tone of voice. It gets words from captions or speech-to-text only.
- Some sites limit cloud servers. When that happens the browser route or an attached file fills the gap.
- It studies one post at a time and does not open other links found inside a post.
- What a post claims is reported as a claim, not as checked fact, and the ad-label check reports what is visible, not a legal verdict.
- You are responsible for following each platform's terms, copyright law and privacy law where you live. This is a study tool, not legal advice.
- If a report made with this tool concerns you, or you want something removed from this repository, write to support@bitvault.club.
