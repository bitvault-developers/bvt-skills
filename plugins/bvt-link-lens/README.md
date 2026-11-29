# BVT Link Lens

A Claude plugin that studies one social media post for you. Paste the link to a post, image or video, and Claude opens it, looks at the pictures, reads the caption, listens for the words, and writes a full description as a PDF report.

## What it does
- **Works with many platforms:** Instagram, Facebook, WhatsApp Channels, YouTube, TikTok, X, Threads, LinkedIn, Reddit, Pinterest, Snapchat, Telegram and more.
- **Watches the video:** picks the key frames, lays them out with their times, and looks at each one.
- **Reads the words:** the caption, hashtags, text on screen, and what is said (from the platform's captions or speech-to-text, in many languages).
- **Writes the report:** summary, scene-by-scene timeline, style and editing, message and audience, reach, claims worth checking, and what could not be read.
- **Makes a PDF** you can keep, print or share. Hindi, Arabic, Chinese and other scripts print correctly.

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

1. **Direct:** public details and media with [yt-dlp](https://github.com/yt-dlp/yt-dlp) and [gallery-dl](https://github.com/mikf/gallery-dl).
2. **Browser:** opens the link in your own browser (with Claude's browser tools) and captures the video frame by frame.
3. **Web tools:** a web fetch or a connected scraper for the caption and a screenshot.
4. **Your file:** you attach the video or image.

## What it needs
- Python 3.9+, ffmpeg and Pillow. yt-dlp, gallery-dl and faster-whisper are installed on first use when the network allows.
- A PDF engine: Chromium (through Playwright or an installed Chrome), WeasyPrint or wkhtmltopdf.

## Limits and rules
- It studies public posts, or posts you can open with your own sign-in. It stops at sign-in walls, private accounts and CAPTCHAs, and never asks for a password.
- It only looks. It never likes, follows, comments or messages.
- It describes people by what is visible and never works out who someone is from a face.
- Pictures of real people stay out of the PDF unless the post is your own. The report describes the post; it is not a copy of it, and the downloaded file is deleted afterwards.
- Claude cannot hear music or tone of voice. It gets words from captions or speech-to-text only.
- Some sites limit cloud servers. When that happens the browser route or an attached file fills the gap.
- Follow each platform's terms and your local law when you use it.
