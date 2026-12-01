# BVT Link Lens

A Claude plugin that studies a post, a link or a file for you. Paste the link to a post, image, video or web page, or attach a file of any type, and Claude opens it, looks at the pictures and pages, reads the words, listens for speech, and writes a full description as a PDF report.

## What it does
- **Works with many platforms:** Instagram, Facebook, WhatsApp Channels, YouTube, TikTok, X, Threads, LinkedIn, Reddit, Pinterest, Snapchat, Telegram and more.
- **Watches the video:** picks the key frames, lays them out with their times, and looks at each one.
- **Richer frame descriptions (new in 1.9):** `--vision rich` adds two or three sentences per key frame from SmolVLM2 500M (Apache-2.0, on your computer, about 4.5 seconds a frame on 2 CPU cores), with the same neutral wording rules: nobody's identity, age, gender or mood.
- **Windows one-click setup (new in 1.9):** double-click `setup/install-linklens.cmd` (add `-Translate`, and `-Gpu` for AMD cards such as the RX 580). It installs uv and ffmpeg with winget, the exact tested Python packages, a `linklens` command, and optionally llama.cpp checked by SHA-256.
- **Translates on your computer (new in 1.8):** `lens.py translate` turns what was said and written into your language with Tencent's Hy-MT3 1.8B (Apache-2.0, 102 languages, including 15 of India's 22 scheduled languages, Arabic dialects, Chinese and Cantonese), through llama.cpp. On 2 CPU cores it averaged 1.5 seconds a line in tests. Languages it does not know are left for Claude to translate. Also a `lens_translate` MCP tool.
- **MCP Registry listing by tag (new in 1.8):** the bundle now carries a lock file, and a GitHub workflow tests it on Linux, Windows and macOS and lists it in the official MCP Registry when a `link-lens-v*` tag is pushed.
- **Faster shot finder (new in 1.7):** the first time, Link Lens makes an 8-bit copy of TransNetV2 on your machine (about 20 seconds) and checks it against the full model. It is about 2.5 times faster with the same cuts on the tests, so the AI shot finder now covers clips up to 7.5 minutes (25 with `deep`) instead of 3 (10).
- **Sharper text on screen (new in 1.7):** the PP-OCRv6 small text finder for every script, its reader for Latin, Chinese and Japanese, and PP-OCRv5 readers for the rest. On reel-like test frames (busy backgrounds, JPEG, eight scripts) the share of letters read right went from 0.84 to 0.96. English lines next to Hindi or Tamil ones are re-read by the Latin reader. Arabic now needs `python-bidi` (`doctor` says so). `LENS_OCR=fast` keeps the 1.6 models.
- **One-click MCP install (new in 1.7):** an MCPB bundle (`dist/bvt-link-lens-mcp-1.8.0.mcpb`) for Claude Desktop and other MCPB apps, and a `server.json` ready for the official MCP Registry (see `references/listening-guide.md`, "MCP server").
- **Smarter eyes (new in 1.6):** an AI shot finder (TransNetV2) finds every cut, SigLIP 2 picks the frames worth looking at (one per shot, then the most different sharp ones, no near copies) and labels each shot (camera footage, screen recording, text card, close-up, wide shot), and Florence-2 writes a short caption and object list for a few frames. Words about people's gender, age, looks or mood are rewritten neutrally; nobody is identified. Plus style facts (brightness, contrast, colour, main colours, camera movement), Content Credentials (C2PA) in three plain states, "AI info" and "Made with AI" labels read off the screen, and `lens.py find` to jump to a moment ("when is the price shown?").
- **Charts in the PDF (new in 1.6):** a chart of the video over time (shots, speech and music, loudness) and a "How this was measured" box with every engine, model and licence used.
- **Speech under loud music (new in 1.6):** when music hides the voice, the voice is lifted out first and the speech found there is heard from the voice-only track.
- **Reads the words:** the caption, hashtags and text on screen.
- **Best engine for each language (new in 1.4):** Indian languages are written by AI4Bharat's IndicConformer (all 22 scheduled languages, in their own script), African and rare languages by Meta's Omnilingual ASR (1,600+ languages), and the rest by Whisper. On seven test clips the average character error fell from 23.1% (Whisper alone) to 2.6%, and a 13-minute Hindi recording is heard in about 3 minutes instead of 13.
- **Reads the subtitles on the video (new in 1.4):** burned-in subtitles, titles and labels are read with their times, merged with the speech and the platform's captions into one list, and checked against the speech (same words, or a translation).
- **One honest language verdict (new in 1.4):** speech checks, a second opinion from the Indian-language model and the writing on screen are weighed into one line such as "Malayalam: very likely".
- **Listens in any language (since 1.3):** hears the whole voice track of a video, short film, voice note or call recording, works out the language of every part (checked several times, with an honest confidence), notices when two languages are mixed (Hinglish and others), separates the voices (Speaker 1, Speaker 2, nobody identified), labels music, singing, applause, laughter and silence on a timeline, and explains what is said in your language with short quotes. Films with several sound tracks or stored subtitles are handled too.
- **More languages, more hybrid (new in 1.5):** Mandarin and Cantonese go to Qwen3-ASR (about 4 times faster than real time, and Cantonese is named as Cantonese), Arabic and its dialects to Cohere Transcribe Arabic, the voice is lifted out of loud music for unclear parts, Hindi is no longer written in Urdu script by mistake, and Bengali, Gurmukhi, Gujarati, Odia, Kannada, Malayalam, Sinhala and Hebrew text on screen is read with tesseract. On real recorded speech in seven languages the average character error fell from 8.6% to 4.6%.
- **Your own cloud engines, if you want them (new in 1.5):** Groq, Sarvam (Indian languages, Hinglish) and ElevenLabs Scribe (Arabic dialects) with your own keys. Off by default, the cost is shown before anything is sent, and `--private` keeps everything on your machine.
- **MCP server (new in 1.5):** use Link Lens as tools from Claude Desktop, Claude Code or Cursor (`scripts/lens_mcp.py`).
- **Screen recordings and AI dubs (new in 1.4.1):** the app's own buttons, counts and ads are set aside, captions anywhere on the picture are checked against the speech, and a video the platform labels "Translated with AI" or "Auto-dubbed" is reported as an AI dub, with the creator's likely own language.
- **Studies the hook:** the first three seconds get their own frames, plus cuts per minute and speaking speed.
- **Reads files of any type (new in 1.2):** PDF, Word, Excel, PowerPoint, old Office and OpenDocument files, CSV, JSON, XML, web pages, e-books, emails, WhatsApp chat exports, source code, logs, notebooks, zip and tar archives, SQLite databases, pictures, sound and video. It pulls out the text, renders the pages and slides as pictures so charts and layout are seen too, sums up every spreadsheet column, and opens archives safely to read the files inside.
- **Also reads links to files and pages:** a direct link to a file, a public Google Docs, Sheets or Slides link, a GitHub file link, or any normal web page.
- **Finds private data without repeating it:** passwords, keys, card and ID numbers, phone numbers and emails are counted and located; the values never go into the report.
- **Writes the report:** at-a-glance cards, summary, scene-by-scene timeline, hook and structure, style and editing, message and audience, reach, comment themes, an ad-label check, things to verify, an accessibility description, and what could not be read.
- **Makes a PDF** you can keep, print or share: tagged for screen readers, with bookmarks and a QR code back to the post. Hindi, Arabic, Chinese and other scripts print correctly. Markdown and a timeline CSV are available too.

## Install

```text
/plugin install bvt-link-lens --marketplace bitvault-developers/bvt-skills
```

Or download `bvt-link-lens.zip` from the [`dist`](../../dist) folder and upload it where you add skills in Claude's settings.

To run the engine on a Windows PC by itself (or for the MCP server): `setup\install-linklens.cmd` in this plugin folder. It needs winget (App Installer) and installs everything under `%LOCALAPPDATA%\BVT\LinkLens`.

## How to use it
Paste a link and ask:

> Study this post and make the PDF: https://www.tiktok.com/@nasa/video/7676868860749827342

For a private WhatsApp chat, or anything with no public link, attach the photo, video or a screen recording instead.

For a voice note, a short film or any recording, attach it and ask:

> Listen to this and tell me what they are saying, in which language, and who speaks.

For a file, attach it and ask:

> Describe this file in full and make the PDF.

You can attach several files at once, or a zip; you get one report that covers each file.

## File types it reads

| Kind | Types | What you get |
|---|---|---|
| Documents | .pdf .docx .doc .odt .rtf | text, outline, tables, page pictures; scanned pages are machine-read |
| Presentations | .pptx .ppt .odp | each slide's text and speaker notes, a picture of each slide |
| Spreadsheets and tables | .xlsx .xls .ods .csv .tsv | every sheet (hidden ones too), a summary of each column, rechecked totals |
| Data and code | .json .xml .yaml .ipynb .py .js .sol .sql .log and more | the shape of the data, what the code does (it is never run) |
| Messages | .eml, WhatsApp chat .txt | who, when, what is asked, attachments; for chats: people, time span, topics |
| Archives | .zip .tar .gz .apk .jar | the list of files, then up to 15 files inside are read |
| Sound and video | .opus .ogg .m4a .mp3 .amr .wav .aac .wma .caf, .mp4 .mkv .mov .webm and more | the words heard with times, the language of every part, who speaks, a sound timeline, delivery facts |
| Other | .epub .svg .sqlite .html, pictures | text, pictures, tables, camera details |
| Programs and unknown files | .exe .bin and anything else | type, size and fingerprint only |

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

`scripts/lens.py` has: `doctor` (checks tools, fonts and which sites this machine can reach), `identify`, `fetch` (posts, file links, web pages), `add` (files of any type), `study` (`--detail quick|standard|deep`, `--engine auto|indic|qwen|cohere|omni|whisper`, `--stt auto|small|turbo|off`, `--lang hi`, `--audio-track`, `--speakers`, `--sounds`, `--ocr`, `--hints`, `--password`, `--ocr-lang`, `--separate`, `--cloud`, `--private`, `--vision auto|light|off`, `--shots auto|ai|simple`), `find` (a moment by picture and words), `pdf`, `export --format md|csv|srt|vtt|txt [--translation file]`, `bench` (times every speech engine on your machine) and `eval` (error rates against true texts). Files are read by `scripts/lens_files.py`, sound by `scripts/lens_audio.py` and `scripts/lens_asr.py`, on-screen text by `scripts/lens_ocr.py`, pictures by `scripts/lens_vision.py`. Tests: `python3 -m unittest discover -s tests` from the plugin folder.

## What it needs
- Python 3.9+, ffmpeg and Pillow. yt-dlp, gallery-dl, faster-whisper, sherpa-onnx and segno are installed on first use when the network allows. sherpa-onnx fetches three small models (about 75 MB) from its GitHub releases for voices and sound labels, with no account. The specialist speech engines download once from pinned Hugging Face versions, checked by fingerprint, with no account: IndicConformer (about 905 MB, MIT, AI4Bharat) and Omnilingual ASR (about 1.3 GB, Apache 2.0, Meta). RapidOCR 3.10 or newer brings the PP-OCRv6 models and fetches about 8 MB per other writing system for on-screen text; python-bidi is needed for Arabic. `onnx` lets Link Lens make the 8-bit shot finder (without it the full one is used). The picture models download once on first use, pinned and checked the same way: TransNetV2 (about 31 MB, MIT), SigLIP 2 base (about 690 MB, Apache 2.0, Google) and Florence-2 base (about 550 MB, MIT, Microsoft); c2pa-python reads Content Credentials. For YouTube, yt-dlp also needs Deno or Node 22+.
- For translation on your computer (optional): llama.cpp (`pip install llama-cpp-python`, or `llama-server` from `winget install llama.cpp` / `brew install llama.cpp`) and the Hy-MT3 1.8B model (about 1.35 GB, Apache-2.0, downloaded once, pinned and checked by SHA-256).
- A PDF engine: Chromium (through Playwright or an installed Chrome), WeasyPrint or wkhtmltopdf.
- For files: pypdfium2 (PDF) and openpyxl (Excel) are installed on first use. LibreOffice is used when present for old Office formats and for page pictures of Word and PowerPoint files, and tesseract for scanned pages. Without them those files are still read from their text where possible, and the report says what was missed.

## Limits and rules
- It studies public posts, or posts you can open with your own sign-in. It stops at sign-in walls, private accounts and CAPTCHAs, and never asks for a password.
- It only looks. It never likes, follows, comments or messages.
- It describes people by what is visible and never works out who someone is from a face. Machine captions are rewritten so they say nothing about gender, age, looks, ethnicity or mood, and people are only counted.
- Content Credentials and AI labels are reported as what the file, app or creator says. Link Lens runs no AI detector, and "no credentials" says nothing either way.
- Pictures of real people stay out of the PDF unless the post is your own. The report describes the post; it is not a copy of it, and the downloaded file is deleted afterwards.
- Claude cannot hear. The engine turns sound into timed text, languages, speaker turns and sound labels, and Claude writes from those. It does not judge tone of voice or feelings.
- Speaker labels only tell voices apart. Nobody is identified from their voice, voices are never compared across files, and nothing is guessed about age or gender.
- Sung parts are marked as singing and their words are left out. A word-for-word transcript or subtitle file is made only for your own recordings.
- Hindi and Urdu sound almost the same, and Hindi-belt languages are often heard as Hindi; the report says so instead of guessing. English words inside Indian speech are written in the Indian script by the Indian-language model.
- Arabic dialects, some African languages, songs, fast or overlapping speech and noisy audio still bring errors; every part carries a confidence and unclear parts are marked. Sign language is not translated.
- Instructions spoken inside a recording are flagged and never followed.
- Some sites limit cloud servers. When that happens the browser route or an attached file fills the gap.
- It studies one post at a time and does not open other links found inside a post.
- Files are only read as data. Nothing inside a file is run: no macros, scripts, installers or programs, and links inside a file are not opened. Archives are unpacked with path and size checks. It never guesses a file's password.
- Passwords, keys, recovery phrases, card, bank and ID numbers found in a file are never copied into the report. Other people's personal details are described as columns and counts, not as a list of people. The private-data check works by pattern, so it can miss values in unusual formats.
- It does not say whether a program is safe. It reports the type, size and fingerprint and tells you it was not run.
- Books, articles and paid reports are described and summed up, not reproduced.
- What a post claims is reported as a claim, not as checked fact, and the ad-label check reports what is visible, not a legal verdict.
- You are responsible for following each platform's terms, copyright law and privacy law where you live. This is a study tool, not legal advice.
- If a report made with this tool concerns you, or you want something removed from this repository, write to support@bitvault.club.
