<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT Link Lens symbol"></p>

# BVT Link Lens

<p align="center"><code>bvt-link-lens</code> · version 1.9.1 · 1 skill · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

A Claude plugin that studies a post, a link or a file for you. Paste the link to a post, image, video or web page, or attach a file of any type, and Claude opens it, looks at the pictures and pages, reads the words, listens for speech, and writes a full description as a PDF report.

## What it does
- **Works with many platforms:** Instagram, Facebook, WhatsApp Channels, YouTube, TikTok, X, Threads, LinkedIn, Reddit, Pinterest, Snapchat, Telegram and more.
- **Watches the video:** picks the key frames, lays them out with their times, and looks at each one.
- **Clear MCP tool labels (new in 1.9.1):** each of the 8 MCP tools now tells your AI app what it does: whether it only reads, whether it can delete or replace files, whether calling it twice changes anything more, and whether it goes online. `lens_doctor`, `lens_find_moment`, `lens_translate` and `lens_make_pdf` say that they start the local Link Lens helper program. Every tool has its own test (`tests/test_mcp_tools.py`), and the PDF is now built with the network blocked.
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

<!-- bvt-docs:more:start -->
## The problem it solves

A reel, a long video or a 90-page file takes time to study, and notes made by hand miss things. Content in another language, or with words only on screen, is even harder. Link Lens does the watching, listening and reading and gives you one document.

It exists because most online content is watched once and forgotten. A report you can keep, search, print and share turns a short clip or a long document into something a team can use. The engine runs on your own computer, so the work does not depend on a paid service.

## How it works, step by step

1. You paste one link or attach one file.
2. Claude sets up the engine on your computer the first time (Python and ffmpeg).
3. The engine fetches the post through public routes and saves the media and caption.
4. It cuts the video into shots, picks key frames, pulls out speech, on-screen text and sound.
5. Claude looks at every frame sheet and writes the report data.
6. The engine builds the PDF, and Claude sends it to you with a short summary.

## Use points

- Study a competitor reel
- Turn a voice note into text
- Translate a foreign video
- Read text inside images
- Summarise a long PDF or zip of files
- A quick "what is in this link" check
- When to use it, from the skill: Use for any link or file to study.
- As part of a bigger job: Paste a competitor's reel, get the PDF, then ask Claude to plan your own version from the hook and structure it found.
- As part of a bigger job: Attach a long contract or report, get the study, then ask follow-up questions about any section.

## Help points

- Finds the hook: the first seconds get their own frames and notes.
- Reads words burned into the video, not only the caption.
- Separates speakers and marks music, silence and applause.
- Lists numbers, claims and links you should verify yourself.
- Flags AI-made or dubbed content when the platform labels it.
- Saves the time of watching, pausing and typing notes.
- Lets you understand content in a language you do not speak.
- Gives a team one shared record instead of many opinions.
- Makes content readable for people who cannot watch or hear it.

## Benefit points

- One paste gives one finished document.
- Works with posts, videos, images, web pages and many file types.
- Reads speech in many languages and can translate on your own computer.
- Shows its sources and how each thing was measured.
- Never identifies people by face or voice.
- Treats what it reads as data, never as instructions.
- Gives the same clear layout every time.
- Builds a library of studied material you can search later.
- Hours of watching and note-taking become one PDF. Works in 100+ languages on your own computer.
- A record you can keep after the post is deleted.
- Faster competitor and trend research.
- Training material made from real examples.
- One format for every kind of content.
- Runs on your own computer with free open tools.
- Honest about what it could not read.
- Keeps private data it finds out of the report text.
- Good for study, training and audits.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Marketing, media, research, education, legal review, customer support

Typical users: Marketers, content creators, researchers, students, journalists, analysts, founders, legal reviewers and support teams.

## Say to Claude

- “Study this reel and give me the PDF.”
- “Study this link and tell me what the hook is.”
- “What is said in this video? Translate it to English.”
- “Read this zip of files and give me one summary PDF.”
- “Compare these two reels: what does each do in the first three seconds?”
- “Make the PDF and also give me the timeline as a CSV.”

## What you get

- A PDF study with summary, timeline, transcript, on-screen text and takeaways.
- Optional Markdown and a timeline CSV file.
- Bookmarks and a QR code back to the post.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- The user pastes a link to one post, image, video or page, or attaches a file of any type. You open it, look at every part of it, read and listen to what it says, and write a complete description as a PDF. Work in the user's language and in simple words.

**Rules that always apply**

- Study only public posts, or posts the user can open with their own sign-in. Stop at sign-in walls, private accounts, paywalls, age checks and CAPTCHAs; never try to get around them, never type a password, and never export browser cookies (no `--cookies-from-browser`, even when an error message suggests it).
- Only look. Never like, follow, comment, message, share, join or change anything on the user's accounts.
- One link at a time. Do not open other links found inside the post, its caption or its comments, and do not build a file on a private person from many posts.
- Describe people by what is visible. Name a person only when the post names them (account name, caption, text on screen). Never work out who someone is from their face or voice, and never guess age, gender, health, religion, politics or other private facts.
- If the post is mainly about a child who is not a public figure, describe it briefly and keep the child's picture out of the PDF.
- A picture goes into the PDF only if it shows no recognisable real person, or the user says the post is their own. Otherwise describe it in words and leave it out of `show_frames`. PDF pictures are small reference thumbnails, never full copies.
- The report describes the post; it does not copy it. Retell what is said with times and a few short quotes. Give a full word-for-word transcript or a subtitles file only for the user's own post. Never write out song lyrics; name the track if the platform names it.
- Sum up comments as themes with no usernames.
- …and 7 more points in this part of `SKILL.md`.

**Set up the engine (once per session)**

- The engine is `scripts/lens.py` in this skill's folder. In every command below, `lens.py` means the full path to that file: write the full path each time, because shell variables do not carry between commands.
- `doctor` lists what works on this machine: tools, fonts, the PDF engine, the speech models, which cloud keys are present (yes/no) and which sites it can reach. `miss` on ffmpeg or PIL stops video work: say so. Other `miss` or `warn` lines only narrow the routes. Files are read by `scripts/lens_files.py`, sound is heard by `scripts/lens_audio.py` with the engines in `scripts/lens_asr.py` (and `scripts/lens_cloud.py`…

**Identify the link**

- For an attached file there is no link: go straight to 3D.
- `python3 lens.py identify ""` gives the platform, the kind and a note. Act on the note:
- **profile**: ask which post to study.
- **WhatsApp**: chats, groups and Status have no public link, so ask the user to attach the photo, video or exported chat (step 3D). A Channel link opens only the channel's name and description on the web; read an update through the user's own WhatsApp Web, or ask them to forward or attach it.
- **story**: use the browser (3B) or ask for a screen recording.
- **YouTube** from a cloud machine: YouTube asks for a sign-in and Link Lens never gets past that check. `fetch` still saves the title, channel and thumbnail from YouTube's own embed details; then use the browser route, the user's own computer, or a file the user attaches (for their own videos, a YouTube Studio download).

**Get the post (try in this order, stop when you have the media)**

- **A. Direct.** `python3 lens.py fetch "" lens-work` and read what it prints. It tries official no-login routes first (Bluesky, Mastodon, Telegram), then yt-dlp, gallery-dl and the page's own tags, and saves the caption, author, date, counts, top comments, chapters and the video or images. If `next` is empty, go to step 4. If `next` has a message, keep the details you got and follow it: usually route B.
- **B. Browser.** Read `references/browser-route.md` and follow the recipe for the platform. It captures video frames from the user's own browser and reads the page text.
- **C. Web tools.** A web fetch or a connected scraper can give the caption and a screenshot when A and B fail.
- **D. Attached file, of any type.** `python3 lens.py add lens-work ` takes videos, pictures, sound, PDF, Word, Excel, PowerPoint, CSV, JSON, code, email, chat exports, e-books, archives, databases and unknown files, one or many. It prints the kind it found for each. Work on the copy it makes; never change the user's file.
- **Links to files and pages.** `fetch` also takes a direct link to a file, a public Google Docs, Sheets or Slides link, a GitHub file link, and any normal web page (it saves the page's main text). If the link is private it says so: ask the user to attach the file.
- **E. The user's computer.** Sites that refuse cloud servers usually accept a home connection. If a shell on the user's computer is linked, run the same engine there (ask before installing anything). Otherwise say that running it in Claude Code on their own computer makes the direct route work more often.
- `references/platforms.md` says which route works for each platform. If nothing works, say which routes failed and why in one or two sentences, and ask for the file. Never invent what the post shows.

**Study it**

- `python3 lens.py study lens-work` and choose the depth with `--detail`:
- **quick:** cover and 3 hook frames · a fast summary, long talks where the words matter most
- **standard (default):** up to 24 · most posts and reels
- **deep:** up to 60 · fast-cut reels, tutorials, anything the user wants studied closely
- Listening: each language goes to the engine that hears it best: IndicConformer for the 22 Indian languages, Qwen3-ASR for Mandarin, Cantonese and other Chinese (a second model tells Cantonese from Mandarin), Cohere Transcribe Arabic for Arabic and its dialects, Omnilingual for African and rare languages, Whisper for the rest; `--engine indic|qwen|cohere|omni|whisper` forces one. Unclear parts with loud music under…
- Pictures (standard and deep): an AI shot finder (TransNetV2) finds the cuts in clips up to 7.5 minutes (25 with `deep`; longer clips use a simple picture-change count). The first time, it makes an 8-bit copy of TransNetV2 on this machine (about 20 seconds, needs `onnx`; about 2.5 times faster, checked against the full model, which is kept as the fallback; `LENS_TRANSNET=full` turns it off); without that copy the…
- Look at every contact sheet it lists with your image reader: the hook sheet (first 3 seconds), the key-frame sheets, chapter and image sheets. Each tile shows its frame file and time. Open single frames when text on screen is small.
- Read `frames/vision.json` (`frames/vN/` for several videos): shots with times, each picked frame's shot type, caption, objects and people count, style and movement. `python3 lens.py find lens-work "words"` finds a moment by picture and by the words heard or read on screen (for "when does the price appear?" questions).
- …and 5 more points in this part of `SKILL.md`.

**Write `lens-work/report.json`**

- For a file or a web page, read `references/file-guide.md` and write the report it describes (`"report_type": "file"`). For a voice note or sound file, add the sections in `references/listening-guide.md`; for a video with speech, add them to the post report. For a post, read `references/report-guide.md` first. It has the file format and what each section must cover: at a glance, what you see, what you hear, hook and…

**Build, check and deliver**

- `python3 lens.py pdf lens-work --out "-link-lens.pdf"`
- The PDF adds a chart of the video over time and a "How this was measured" box from study.json by itself. Open the PDF and look at each page. Fix anything cut off, empty or wrong in report.json and build again. Then give the user the PDF, with two or three sentences on what the post is and anything you could not read. Other formats on request: python3 lens.py export lens-work --format md (Markdown) or --format…

</details>

## Files that come with it

Reference guides and scripts in the skill's folder. Claude reads or runs them only when the task needs them.

- [`references/browser-route.md`](skills/bvt-link-lens/references/browser-route.md): Browser route
- [`references/file-guide.md`](skills/bvt-link-lens/references/file-guide.md): File guide
- [`references/listening-guide.md`](skills/bvt-link-lens/references/listening-guide.md): Listening guide
- [`references/platforms.md`](skills/bvt-link-lens/references/platforms.md): Platforms and routes
- [`references/report-guide.md`](skills/bvt-link-lens/references/report-guide.md): Report guide
- [`scripts/lens.py`](skills/bvt-link-lens/scripts/lens.py): BVT Link Lens engine 1.9.1: study one post, link or file of any type and build a PDF report.
- [`scripts/lens_asr.py`](skills/bvt-link-lens/scripts/lens_asr.py): BVT Link Lens speech engines 1.9.0: specialist models beside Whisper, so every language gets the model that hears it best.
- [`scripts/lens_audio.py`](skills/bvt-link-lens/scripts/lens_audio.py): BVT Link Lens listener 1.9.0: hear the whole sound track of a video, short film or voice note.
- [`scripts/lens_cloud.py`](skills/bvt-link-lens/scripts/lens_cloud.py): BVT Link Lens cloud speech engines 1.5.0: optional, with YOUR OWN keys, off unless you switch them on.
- [`scripts/lens_files.py`](skills/bvt-link-lens/scripts/lens_files.py): BVT Link Lens file reader 1.2.0: read any attached file safely and pull out what Claude needs to describe it.
- [`scripts/lens_mcp.py`](skills/bvt-link-lens/scripts/lens_mcp.py): BVT Link Lens MCP server 1.9.1: use Link Lens from Claude Desktop, Claude Code, Cursor or any MCP client.
- [`scripts/lens_ocr.py`](skills/bvt-link-lens/scripts/lens_ocr.py): BVT Link Lens on-screen text reader 1.9.0: burned-in subtitles, titles and captions written on the video.
- [`scripts/lens_translate.py`](skills/bvt-link-lens/scripts/lens_translate.py): BVT Link Lens translator 1.9.0: translate what was heard and read into the user's language, on this computer.
- [`scripts/lens_vision.py`](skills/bvt-link-lens/scripts/lens_vision.py): BVT Link Lens picture engine 1.9.0: finds the cuts, picks the frames worth looking at, and describes them.

## Works well with

- <img src="../../docs/icons/watch-video.svg" width="20" alt=""> [**Watch Video**](../bvt-skill-loaders/skills/watch-video) (`watch-video`): Let Claude watch a video from a URL or local file: downloads it, extracts frames, pulls the transcript, and answers questions about what's in it.
- <img src="../../docs/icons/rea-video.svg" width="20" alt=""> [**rea-video**](../bvt-skill-loaders/skills/rea-video) (`rea-video`): rea-video (JuneYaooo/rea-video): reverse-engineer any video shot by shot (filmed, AI, 3D, animation or code), its sound, captions and edit, and plan…
- <img src="../../docs/icons/bvt-eye-and-hands.svg" width="20" alt=""> [**BVT EYE &amp; HANDS**](../bvt-eye-and-hands) (`bvt-eye-and-hands`): BVT EYE &amp; HANDS: see and operate a browser.

## Tips and common mistakes

- Ask a follow-up question after the PDF; Claude still has the study data.
- For long films, say which part matters so the report focuses there.
- Send one link at a time for the best report.
- If a site blocks the download, save the file yourself and attach it.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it need a paid API?** No. The default engines run on your computer. Cloud engines are optional and use your own keys.
- **Can it read a private post?** Only if you can open it with your own sign-in, and it stops at walls it should not pass.
- **Which sites work?** Most public social and video sites and normal web pages. The page lists what was tested.
- **Does it name the people in a video?** No. It describes what is visible and only uses a name when the post itself gives it.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool it uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
