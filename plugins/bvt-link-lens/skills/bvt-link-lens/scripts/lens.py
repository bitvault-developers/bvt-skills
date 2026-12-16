#!/usr/bin/env python3
"""BVT Link Lens engine 1.9.1: study one post, link or file of any type and build a PDF report.

  lens.py doctor                         check tools, fonts and which sites this machine can reach
  lens.py identify <url>                 which platform and what kind of link this is
  lens.py fetch <url> <dir>              get a post's public details and media, a file behind a link, or a web page
  lens.py add <dir> <file> [...]         use local files of any type (documents, sheets, slides, archives, media ...)
  lens.py study <dir> [--detail quick|standard|deep] [--frames N] [--stt auto|small|turbo|large|base|off]
                      [--engine auto|whisper|indic|omni|qwen|cohere] [--lang hi] [--stt-minutes 30] [--speakers auto|off|N]
                      [--sounds on|off] [--ocr on|off] [--hints on|off] [--audio-track N] [--password X] [--ocr-lang eng]
                      [--separate auto|on|off] [--cloud off|auto|groq|sarvam|elevenlabs] [--private]
                      [--vision auto|light|rich|off] [--shots auto|ai|simple]
                                          videos and sound: shots and the best frames (AI picture models), shot types,
                                          captions, look and movement, Content Credentials, the words heard (best engine
                                          for each language), the language of every part, speakers, sounds, on-screen text.
                                          Files: text, page pictures, facts. Re-running resumes an unfinished long file.
  lens.py find <dir> "words"             find the moment: picture search plus the words heard and read on screen
  lens.py pdf <dir> [--out report.pdf]   build the PDF from <dir>/report.json (adds a timeline chart and
                                          a "How this was measured" box from study.json)
  lens.py translate <dir> [--to en] [--max 400]
                                          translate the words heard and the text on screen on this computer
                                          (Hy-MT3 1.8B, 102 languages, through llama.cpp) into translation-<code>.json
  lens.py export <dir> --format md|csv|srt|vtt|txt [--translation translation-en.json [--only]]
                                          report as Markdown, timeline as CSV, or the words heard (own recordings only)
  lens.py bench <file> [--lang hi] [--seconds 60]
                                          time every speech engine on this machine
  lens.py eval <folder> [--engine auto] [--lang hi]
                                          error rate against reference texts (audio.ext + audio.txt pairs)

Python 3.9+, ffmpeg and Pillow. yt-dlp, gallery-dl, faster-whisper and segno are used when present.
Files are read by lens_files.py (same folder): pypdfium2, openpyxl, LibreOffice and tesseract are used when present.
Sound is heard by lens_audio.py and lens_asr.py (same folder): faster-whisper, IndicConformer and Omnilingual ASR through
onnxruntime, Qwen3-ASR (Chinese, Cantonese) and Cohere Transcribe (Arabic) through sherpa-onnx, which also gives speaker
turns, sound tags and voice-from-music separation; optional cloud engines with your own keys in lens_cloud.py;
on-screen text by lens_ocr.py (RapidOCR, then tesseract for scripts RapidOCR has no model for); pictures by
lens_vision.py (TransNetV2 shots, SigLIP 2 frame picking and labels, Florence-2 captions, c2pa-python credentials).
lens_translate.py translates on this computer (Hy-MT3 1.8B through llama.cpp, optional).
lens_mcp.py (same folder) runs Link Lens as an MCP server for Claude Desktop, Claude Code and Cursor.
"""
import base64, csv, html, io, json, math, os, re, shutil, subprocess, sys, time, urllib.parse, urllib.request
from pathlib import Path

UA = "Mozilla/5.0 (compatible; LinkLens/1.9)"
VIDEO_EXT = {".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi", ".3gp", ".ts", ".flv"}
IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".avif", ".bmp"}
AUDIO_EXT = {".mp3", ".m4a", ".aac", ".ogg", ".oga", ".opus", ".wav", ".flac", ".wma", ".amr", ".aiff", ".aif", ".caf", ".mka", ".weba", ".3ga", ".spx", ".ac3", ".qta", ".awb", ".m4b"}

PLATFORMS = [
    ("Instagram", r"(^|\.)instagram\.com$|^instagr\.am$", [
        (r"^/(?:[^/]+/)?(reels?|tv)/([\w-]+)", "video"), (r"^/(?:[^/]+/)?p/([\w-]+)", "post"),
        (r"^/stories/", "story"), (r"^/share/", "post"), (r"^/[\w.]+/?$", "profile")]),
    ("Facebook", r"(^|\.)facebook\.com$|^fb\.watch$|^fb\.com$", [
        (r"^/(watch|reel|share/[vr])|/videos/", "video"), (r"/posts/|/permalink|story\.php|^/share/p", "post"),
        (r"/photos?/|photo\.php|/photo", "image"), (r"^/stories/", "story"), (r"^/[\w.-]+/?$", "profile")]),
    ("WhatsApp", r"(^|\.)whatsapp\.com$|^wa\.me$", [
        (r"^/channel/[\w-]+/\d+", "post"), (r"^/channel/[\w-]+/?$", "profile")]),
    ("YouTube", r"(^|\.)youtube\.com$|^youtu\.be$", [
        (r"^/(watch|shorts/|live/|embed/|clip/)|^/[\w-]{11}$", "video"), (r"^/post/|/community", "post"),
        (r"^/(@|channel/|c/|user/)", "profile")]),
    ("TikTok", r"(^|\.)tiktok\.com$", [(r"/video/\d+|^/t/|^/[\w]{6,}/?$", "video"), (r"/photo/\d+", "image"), (r"^/@[\w.]+/?$", "profile")]),
    ("X", r"(^|\.)(x|twitter)\.com$|^t\.co$", [(r"/status(es)?/\d+", "post"), (r"^/i/(spaces|broadcasts)/", "video"), (r"^/\w+/?$", "profile")]),
    ("Threads", r"(^|\.)threads\.(net|com)$", [(r"/post/", "post"), (r"^/@[\w.]+/?$", "profile")]),
    ("LinkedIn", r"(^|\.)linkedin\.com$|^lnkd\.in$", [(r"/posts/|/feed/update/|/pulse/|/video/", "post"), (r"^/(in|company)/", "profile")]),
    ("Reddit", r"(^|\.)reddit\.com$|^redd\.it$", [(r"/comments/|^/[\w]+$|/s/", "post"), (r"^/(r|u|user)/[\w-]+/?$", "profile")]),
    ("Pinterest", r"(^|\.)pinterest\.[a-z.]+$|^pin\.it$", [(r"/pin/|^/[\w]+$", "image")]),
    ("Snapchat", r"(^|\.)snapchat\.com$", [(r"/spotlight/|^/t/|/p/", "video"), (r"^/add/", "profile")]),
    ("Telegram", r"^(t|telegram)\.me$", [(r"^/(s/)?[\w]+/\d+", "post"), (r"^/[\w+]+/?$", "profile")]),
    ("Bluesky", r"(^|\.)bsky\.app$", [(r"/post/", "post"), (r"^/profile/[^/]+/?$", "profile")]),
    ("Vimeo", r"(^|\.)vimeo\.com$", [(r"^/\d+|/video/", "video")]),
    ("Twitch", r"(^|\.)twitch\.tv$", [(r"/clip/|^/videos/|^clips\.", "video")]),
    ("ShareChat", r"(^|\.)sharechat\.com$", [(r".", "post")]),
    ("Moj", r"(^|\.)mojapp\.in$", [(r".", "video")]),
    ("Josh", r"(^|\.)myjosh\.in$", [(r".", "video")]),
]
NOTES = {
    ("WhatsApp", "chat"): "This is a chat or group-invite link, not a post. Private WhatsApp chats, groups and Status have no public link: ask the user to attach the photo, video or exported chat.",
    ("WhatsApp", "profile"): "This is a whole WhatsApp Channel. Ask which update to study (open the update, tap Share, Copy link).",
    ("WhatsApp", "post"): "A WhatsApp Channel update is public but has no download route: read it with the browser route, or ask the user to forward or attach the media.",
    ("Reddit", "post"): "Reddit closed its free .json route in May 2026, so direct fetch usually fails: use the browser route.",
    "profile": "This is a profile or channel page, not one post. Ask which post, or study its newest post if the user says so.",
    "story": "Stories vanish after 24 hours and usually need the user's sign-in: use the browser, or ask for a screen recording.",
}


def run(cmd, timeout=600):
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        return p.returncode, p.stdout, p.stderr
    except FileNotFoundError:
        return 127, "", f"{cmd[0]}: not installed"
    except subprocess.TimeoutExpired:
        return 124, "", f"timed out after {timeout}s"


def identify(url):
    url = url.strip()
    if not re.match(r"^https?://", url):
        url = "https://" + url
    u = urllib.parse.urlsplit(url)
    host = (u.hostname or "").lower()
    host = host[4:] if host.startswith("www.") else host
    host = host[2:] if host.startswith("m.") else host
    out = {"url": url, "host": host, "platform": "Other", "kind": "unknown", "note": ""}
    for name, hre, rules in PLATFORMS:
        if re.search(hre, host):
            out["platform"] = name
            if name == "WhatsApp" and (host == "wa.me" or host.startswith("chat.") or u.path.startswith("/send")):
                out["kind"] = "chat"
            elif host == "fb.watch":
                out["kind"] = "video"
            else:
                for pre, kind in rules:
                    if re.search(pre, u.path + ("?" + u.query if "story.php" in pre or "photo.php" in pre else "")):
                        out["kind"] = kind
                        break
            break
    if out["platform"] == "Other" and re.search(r"^/@[\w.@-]+/\d{6,}/?$", u.path):
        out["platform"], out["kind"] = "Mastodon", "post"
    out["note"] = NOTES.get((out["platform"], out["kind"]), NOTES.get(out["kind"], ""))
    return out


def clean(s, n=None):
    s = re.sub(r"\s+\n", "\n", str(s or "")).strip()
    return s if n is None or len(s) <= n else s[:n].rstrip() + "…"


def meta_from_info(i):
    keys = ["id", "title", "description", "uploader", "uploader_id", "channel", "channel_follower_count", "upload_date",
            "timestamp", "duration", "view_count", "like_count", "comment_count", "repost_count", "tags", "categories",
            "track", "artist", "album", "language", "webpage_url", "width", "height", "location", "live_status", "age_limit",
            "thumbnail", "channel_is_verified"]
    m = {k: i.get(k) for k in keys if i.get(k) not in (None, "", [])}
    if i.get("chapters"):
        m["chapters"] = [{"start": int(c.get("start_time") or 0), "time": ts(c.get("start_time") or 0), "title": clean(c.get("title"), 120)} for c in i["chapters"][:40]]
    if i.get("heatmap"):
        peaks = sorted(i["heatmap"], key=lambda h: -(h.get("value") or 0))[:3]
        m["most_replayed"] = [ts(h.get("start_time") or 0) for h in sorted(peaks, key=lambda h: h.get("start_time") or 0)]
    enrich(m)
    com = i.get("comments") or []
    if com:
        com = sorted(com, key=lambda c: -(c.get("like_count") or 0))[:20]
        m["top_comments"] = [{"text": clean(c.get("text"), 400), "likes": c.get("like_count")} for c in com]
    return m


DISCLOSURE = [("#ad", r"(?<!\w)#ad(?!\w)|^\s*ad\s*[:|\-]"), ("advertisement", r"\badvertisement\b|#advert\w*"), ("sponsored", r"#?\bsponsored\b|#sponsor\w*|#spon\b|#sp\b"),
              ("collaboration", r"#?\bcollab(oration)?\b"), ("partnership", r"\bpaid partnership\b|#?\bpartnership\b|#partner\b"), ("employee", r"#employee\b|\bemployee of\b"),
              ("free gift", r"#?\bfree ?gift\b|#gifted\b|\bgifted by\b|#prgift\b|#pr\b"), ("affiliate", r"#?\baffiliate\b|#aff\b|\bcommission(s)? (link|earned)\b"),
              ("promotion", r"#promo\b|#promotion\b|\bpromo code\b|\buse (my )?code\b")]


def enrich(m):
    """Add hashtags, mentions, links, disclosure labels and reverse-image-search links to a details dict."""
    d = m.get("description") or ""
    if d:
        m["hashtags"] = sorted(set(re.findall(r"#[\w\u0900-\u097F]+", d)))
        m["mentions"] = sorted(set(re.findall(r"(?<!\w)@[\w.]+", d)))
        m["links_in_caption"] = sorted(set(re.findall(r"https?://[^\s)>\]]+", d)))[:10]
        m["disclosure_labels"] = [name for name, pat in DISCLOSURE if re.search(pat, d, re.I | re.M)]
    t = m.get("thumbnail")
    if isinstance(t, str) and t.startswith("http"):
        q = urllib.parse.quote(t, safe="")
        m["image_search"] = {"Google Lens": "https://lens.google.com/uploadbyurl?url=" + q, "TinEye": "https://tineye.com/search?url=" + q,
                             "Yandex": "https://yandex.com/images/search?rpt=imageview&url=" + q}
    return m


def files_mod():
    here = str(Path(__file__).resolve().parent)
    if here not in sys.path:
        sys.path.insert(0, here)
    import lens_files
    return lens_files


def media_entry(path, added=False):
    """Type one local file: video, audio, image, or document (anything else)."""
    path = Path(path)
    try:
        kind, label = files_mod().kind_of(path)
    except Exception:
        ext = path.suffix.lower()
        kind = "video" if ext in VIDEO_EXT else "audio" if ext in AUDIO_EXT else "image" if ext in IMAGE_EXT else "binary"
        label = kind
    e = {"path": str(path), "type": kind} if kind in ("video", "audio", "image") else {"path": str(path), "type": "document", "doc_kind": kind, "label": label}
    if added:
        e["added"] = True
    return e


def file_link(url):
    """Share links with a public download route -> (download address, file name, service). None for anything else."""
    u = urllib.parse.urlsplit(url)
    host, path = (u.hostname or "").lower(), u.path
    m = re.match(r"/(document|spreadsheets|presentation)/d/([\w-]{20,})", path)
    if host == "docs.google.com" and m and not m.group(2).startswith("e/"):
        tail, name, svc = {"document": ("export?format=docx", "google-doc.docx", "Google Docs"), "spreadsheets": ("export?format=xlsx", "google-sheet.xlsx", "Google Sheets"),
                           "presentation": ("export/pptx", "google-slides.pptx", "Google Slides")}[m.group(1)]
        return f"https://docs.google.com/{m.group(1)}/d/{m.group(2)}/{tail}", name, svc
    m = re.match(r"/file/d/([\w-]{20,})", path)
    if host == "drive.google.com" and m:
        return f"https://drive.google.com/uc?export=download&id={m.group(1)}", "drive-file", "Google Drive"
    if host in ("dropbox.com", "www.dropbox.com") and re.match(r"/(s|scl)/", path):
        q = [(k, v) for k, v in urllib.parse.parse_qsl(u.query) if k != "dl"] + [("dl", "1")]
        return urllib.parse.urlunsplit((u.scheme, u.netloc, path, urllib.parse.urlencode(q), "")), Path(path).name or "dropbox-file", "Dropbox"
    m = re.match(r"/([^/]+)/([^/]+)/blob/(.+)", path)
    if host == "github.com" and m:
        return f"https://raw.githubusercontent.com/{m.group(1)}/{m.group(2)}/{m.group(3)}", Path(path).name, "GitHub"
    return None


TYPE_EXT = {"application/pdf": ".pdf", "application/zip": ".zip", "text/csv": ".csv", "application/json": ".json", "text/plain": ".txt", "application/epub+zip": ".epub",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation": ".pptx", "application/msword": ".doc", "application/vnd.ms-excel": ".xls",
            "application/vnd.ms-powerpoint": ".ppt", "application/rtf": ".rtf", "application/xml": ".xml", "text/xml": ".xml", "text/markdown": ".md",
            "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif", "image/svg+xml": ".svg", "video/mp4": ".mp4", "audio/mpeg": ".mp3"}


def head_type(url):
    """Content type of a link, lower case, or '' when the site does not say."""
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA}, method=method)
            with urllib.request.urlopen(req, timeout=20) as r:
                return (r.headers.get("Content-Type") or "").split(";")[0].strip().lower()
        except Exception:
            continue
    return ""


def fetch_file(d, res, page_url, dl_url, hint, service):
    """Download one file behind a link into <dir>/media. Never follows a sign-in page."""
    req = urllib.request.Request(dl_url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            ctype = (r.headers.get("Content-Type") or "").split(";")[0].strip().lower()
            if service and ctype == "text/html":
                res["errors"].append(f"{service}: this link is not public (or the file is too large for a direct download). "
                                     "Ask the owner to share it as 'anyone with the link', or attach the file here.")
                res["next"] = "Ask the user to attach the file, or to open sharing to anyone with the link."
                return save(d, "fetch.json", res)
            name = ""
            cd = r.headers.get("Content-Disposition") or ""
            m = re.search(r"filename\*=(?:UTF-8|utf-8)''([^;]+)", cd) or re.search(r'filename="?([^";]+)', cd)
            if m:
                name = urllib.parse.unquote(m.group(1)).strip()
            name = name or urllib.parse.unquote(Path(urllib.parse.urlsplit(r.geturl()).path).name) or hint or "file"
            if not Path(name).suffix:
                name += Path(hint or "").suffix or TYPE_EXT.get(ctype, "")
            name = re.sub(r"[^A-Za-z0-9._-]", "_", name)[-80:] or "file"
            dst = d / "media" / name
            n = 0
            with open(dst, "wb") as f:
                while True:
                    b = r.read(1 << 20)
                    if not b:
                        break
                    n += len(b)
                    if n > 400_000_000:
                        raise ValueError("file larger than 400 MB")
                    f.write(b)
    except Exception as e:
        code = getattr(e, "code", None)
        if service and code in (401, 403, 404):
            res["errors"].append(f"{service}: this link is not public, or the file is gone (the site answered {code}). "
                                 "Ask the owner to share it as 'anyone with the link', or attach the file here.")
        else:
            res["errors"].append("file link: " + clean(getattr(e, "reason", e), 200))
        res["platform"] = service or res["platform"]
        res["next"] = "The file could not be downloaded here. Ask the user to attach it."
        return save(d, "fetch.json", res)
    ent = media_entry(dst)
    res["media"].append(ent)
    res.update({"ok": True, "route": "file link", "platform": service or "File link", "kind": ent.get("label") or ent["type"],
                "meta": {"title": name, "webpage_url": page_url, "file_size_kb": round(n / 1024, 1), "content_type": ctype}, "next": ""})
    return save(d, "fetch.json", res)


def http_get(url, limit=3_000_000, timeout=25):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en"})
    return urllib.request.urlopen(req, timeout=timeout).read(limit)


def dl(url, path, limit=400_000_000):
    path.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r, open(path, "wb") as f:
        n = 0
        while True:
            b = r.read(1 << 20)
            if not b:
                break
            n += len(b)
            if n > limit:
                raise ValueError("file too large")
            f.write(b)
    return str(path)


def strip_tags(h):
    h = re.sub(r"<br\s*/?>|</p>", "\n", h or "")
    return clean(html.unescape(re.sub(r"<[^>]+>", "", h)))


def official(idn, d):
    """No-login official routes: Bluesky public API, Mastodon status API, Telegram public embed page."""
    url, plat, u = idn["url"], idn["platform"], urllib.parse.urlsplit(idn["url"])
    meta, media, want_video, n = {}, [], False, 0
    def grab(src, ext):
        nonlocal n
        n += 1
        try:
            media.append(dl(src, d / "media" / f"api{n:02d}{ext}", 30_000_000 if ext == ".jpg" else 400_000_000))
        except Exception:
            pass
    if plat == "Bluesky":
        m = re.search(r"/profile/([^/]+)/post/([\w]+)", u.path)
        if not m:
            return None
        at = urllib.parse.quote(f"at://{m.group(1)}/app.bsky.feed.post/{m.group(2)}", safe="")
        j = json.loads(http_get("https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread?depth=1&parentHeight=0&uri=" + at))
        th = j.get("thread") or {}
        p = th.get("post") or {}
        rec, au = p.get("record") or {}, p.get("author") or {}
        meta = {"title": clean(rec.get("text"), 120), "description": rec.get("text"), "uploader": au.get("displayName") or au.get("handle"),
                "uploader_id": au.get("handle"), "upload_date": rec.get("createdAt"), "like_count": p.get("likeCount"), "repost_count": p.get("repostCount"),
                "comment_count": p.get("replyCount"), "quote_count": p.get("quoteCount"), "language": (rec.get("langs") or [None])[0], "webpage_url": url}
        em = p.get("embed") or {}
        q = em.get("record") or {}
        q = q.get("record") or q
        if (q.get("value") or {}).get("text"):
            meta["quoted_post"] = {"by": (q.get("author") or {}).get("handle"), "text": clean(q["value"]["text"], 1000)}
        em = em.get("media") or em
        alts = []
        for im in (em.get("images") or [])[:10]:
            grab(im.get("fullsize") or im.get("thumb"), ".jpg")
            if im.get("alt"):
                alts.append(clean(im["alt"], 500))
        if em.get("playlist"):
            want_video = True
            meta["thumbnail"] = em.get("thumbnail")
        if em.get("external"):
            meta["link_card"] = {k: clean(em["external"].get(k), 300) for k in ("uri", "title", "description") if em["external"].get(k)}
        if alts:
            meta["alt_text_by_author"] = alts
        reps = [r.get("post") or {} for r in th.get("replies") or []]
        reps = sorted(reps, key=lambda r: -(r.get("likeCount") or 0))[:20]
        if reps:
            meta["top_comments"] = [{"text": clean((r.get("record") or {}).get("text"), 400), "likes": r.get("likeCount")} for r in reps]
    elif plat == "Mastodon":
        m = re.search(r"/(\d{6,})/?$", u.path)
        j = json.loads(http_get(f"https://{u.netloc}/api/v1/statuses/{m.group(1)}"))
        au = j.get("account") or {}
        text = strip_tags(j.get("content"))
        meta = {"title": clean(text, 120), "description": text, "uploader": au.get("display_name") or au.get("acct"), "uploader_id": au.get("acct"),
                "upload_date": j.get("created_at"), "like_count": j.get("favourites_count"), "repost_count": j.get("reblogs_count"),
                "comment_count": j.get("replies_count"), "language": j.get("language"), "webpage_url": j.get("url") or url}
        alts = []
        for a in (j.get("media_attachments") or [])[:10]:
            if a.get("type") == "image":
                grab(a.get("url"), ".jpg")
            elif a.get("type") in ("video", "gifv") and a.get("url"):
                grab(a["url"], ".mp4")
            if a.get("description"):
                alts.append(clean(a["description"], 500))
        if alts:
            meta["alt_text_by_author"] = alts
    elif plat == "Telegram":
        m = re.search(r"^/(?:s/)?([\w]+)/(\d+)", u.path)
        if not m:
            return None
        raw = http_get(f"https://t.me/{m.group(1)}/{m.group(2)}?embed=1&mode=tme").decode("utf-8", "ignore")
        tx = re.search(r'<div class="tgme_widget_message_text[^>]*>(.*?)</div>', raw, re.S)
        if not tx and "tgme_widget_message_photo_wrap" not in raw and "<video" not in raw:
            return None
        text = strip_tags(tx.group(1)) if tx else ""
        g = lambda pat: (re.search(pat, raw, re.S) or [None, None])[1]
        meta = {"title": clean(text, 120) or f"Post {m.group(2)}", "description": text, "uploader": strip_tags(g(r'tgme_widget_message_owner_name[^>]*>(.*?)</a>')),
                "uploader_id": m.group(1), "upload_date": g(r'<time[^>]*datetime="([^"]+)"'), "view_count_text": g(r'tgme_widget_message_views">([^<]+)<'),
                "webpage_url": f"https://t.me/{m.group(1)}/{m.group(2)}"}
        for ph in re.findall(r"tgme_widget_message_photo_wrap[^>]*background-image:url\('([^']+)'\)", raw)[:10]:
            grab(ph, ".jpg")
        vid = g(r'<video[^>]*src="([^"]+)"')
        if vid:
            grab(vid, ".mp4")
        elif "tgme_widget_message_video" in raw:
            want_video = True
    else:
        return None
    meta = enrich({k: v for k, v in meta.items() if v not in (None, "", [])})
    return {"meta": meta, "media": media, "want_video": want_video}


def blocked_advice(platform, errors, have_media):
    """Plain next step when the site did not give the media to this machine."""
    e = " ".join(errors).lower()
    if have_media:
        return ""
    why = "the site limited this server (too many requests)" if "429" in e or "rate" in e else \
          "the site refused this server" if "403" in e or "forbidden" in e else \
          "the site asked for a sign-in" if "login" in e or "sign in" in e or "log in" in e or "cookies" in e else \
          "no public media was found at this link"
    tip = {"YouTube": "YouTube asks cloud servers to sign in, and Link Lens never gets past that check (no exported cookies, no tricks). "
                      "Allowed routes: the title, channel and thumbnail from YouTube's own embed details (fetched here when possible); "
                      "the browser route in the user's own browser; for the user's own videos, a download from YouTube Studio or captions "
                      "through the YouTube Data API (owner only); or a file the user attaches.",
           "Instagram": "Instagram often limits cloud servers. Trying once more in a minute can work.",
           "Reddit": "Reddit closed its free .json route in May 2026.",
           "WhatsApp": "WhatsApp Channel updates have no download route."}.get(platform, "")
    return f"No media from the direct route: {why}. {tip} Next: use the browser route, or run this engine on the user's own computer, or ask the user to attach the file.".replace("  ", " ")


def pick_sub_lang(i):
    subs, auto, lang = i.get("subtitles") or {}, i.get("automatic_captions") or {}, i.get("language")
    subs = {k: v for k, v in subs.items() if k != "live_chat"}
    for pool in (subs, auto):
        for k in ([lang] if lang else []) + [x for x in pool if x.endswith("-orig")] + ["en", "en-US", "en-GB", "hi"]:
            if k and k in pool:
                return k
        if pool is subs and subs:
            return sorted(subs)[0]
    return None


def og_fetch(url, d):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en"})
        raw = urllib.request.urlopen(req, timeout=25).read(2_000_000).decode("utf-8", "ignore")
    except Exception as e:
        return None, f"page: {e}"
    tags = {}
    for m in re.finditer(r"<meta[^>]+>", raw, re.I):
        t = m.group(0)
        k = re.search(r'(?:property|name)=["\']([^"\']+)', t)
        v = re.search(r'content=["\']([^"\']*)', t)
        if k and v:
            tags.setdefault(k.group(1).lower(), html.unescape(v.group(1)))
    title = tags.get("og:title") or (re.search(r"<title[^>]*>(.*?)</title>", raw, re.S | re.I) or [None, ""])[1]
    meta = {"title": clean(html.unescape(title), 300), "description": clean(tags.get("og:description") or tags.get("description"), 3000),
            "site": tags.get("og:site_name"), "webpage_url": tags.get("og:url") or url}
    meta = {k: v for k, v in meta.items() if v}
    media = []
    img = tags.get("og:image") or tags.get("twitter:image")
    if img:
        try:
            p = d / "media" / "og-image.jpg"
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(urllib.request.urlopen(urllib.request.Request(urllib.parse.urljoin(url, img), headers={"User-Agent": UA}), timeout=25).read(15_000_000))
            media.append(str(p))
        except Exception:
            pass
    if not meta.get("description") and not media:
        return None, "page: no public details (sign-in wall or empty page)"
    return {"meta": meta, "media": media}, None


def fetch(url, d):
    d = Path(d); (d / "media").mkdir(parents=True, exist_ok=True)
    idn = identify(url)
    res = {"url": idn["url"], "platform": idn["platform"], "kind": idn["kind"], "note": idn["note"], "ok": False,
           "route": "none", "media": [], "meta": {}, "errors": []}
    if idn["kind"] in ("chat", "profile"):
        res["errors"].append(idn["note"])
        return save(d, "fetch.json", res)
    fl = file_link(idn["url"])
    if fl:
        return fetch_file(d, res, idn["url"], *fl)
    if idn["platform"] == "Other":
        ext = Path(urllib.parse.urlsplit(idn["url"]).path).suffix.lower()
        try:
            known = ext in set().union(*files_mod().EXT.values()) | IMAGE_EXT | VIDEO_EXT | AUDIO_EXT and ext not in (".html", ".htm", ".xhtml")
        except Exception:
            known = False
        ctype = "" if known else head_type(idn["url"])
        if known or (ctype and not ctype.startswith(("text/html", "application/xhtml"))):
            return fetch_file(d, res, idn["url"], idn["url"], "", "")
    off = None
    try:
        off = official(idn, d)
    except Exception as e:
        res["errors"].append("official route: " + clean(e, 200))
    if off:
        res["meta"], res["route"], res["expects_video"] = off["meta"], "official", off["want_video"]
    if off and not off["want_video"]:
        return finish(d, res, idn)
    yd = [sys.executable, "-m", "yt_dlp", "--no-playlist", "--playlist-end", "10", "--no-warnings", "--no-progress",
          "--socket-timeout", "30", "--retries", "2"]
    if not shutil.which("deno") and shutil.which("node") and "--js-runtimes" in run(yd[:3] + ["--help"], 60)[1]:
        yd += ["--js-runtimes", "node"]
    xa = ["--extractor-args", "youtube:max_comments=20,all,0,0;comment_sort=top"]
    info = None
    for attempt in (1, 2):
        code, out, err = run(yd + xa + ["--write-comments", "-J", idn["url"]], 240)
        if code == 0 and out.strip():
            try:
                info = json.loads(out)
            except Exception:
                info = None
        if info or attempt == 2 or not re.search(r"429|too many requests|rate.?limit", err, re.I):
            break
        time.sleep(25)
    if info:
        entries = [e for e in (info.get("entries") or []) if e] or [info]
        got = meta_from_info(entries[0] if entries[0].get("title") else info)
        res["meta"] = {**got, **res["meta"]} if off else got
        if len(entries) > 1:
            res["meta"]["items_in_post"] = len(entries)
        res["expects_video"] = bool(entries[0].get("duration") or entries[0].get("formats"))
        long_video = (entries[0].get("duration") or 0) > 3 * 3600
        if long_video:
            res["errors"].append("video is longer than 3 hours: not downloaded, details only")
        else:
            code, out, err = run(yd + ["-f", "bv*[height<=720]+ba/b[height<=720]/b", "--max-filesize", "500M", "--merge-output-format", "mp4",
                                       "--write-thumbnail", "--convert-thumbnails", "jpg", "-o", str(d / "media" / "%(autonumber)02d-%(id)s.%(ext)s"), idn["url"]], 1500)
            if code != 0:
                res["errors"].append("video download: " + clean(err.splitlines()[-1] if err.strip() else "failed", 300))
        lang = pick_sub_lang(entries[0])
        if lang and not long_video:
            run(yd + ["--skip-download", "--write-subs", "--write-auto-subs", "--sub-langs", lang, "--sub-format", "vtt/best",
                      "-o", str(d / "media" / "subs.%(ext)s"), idn["url"]], 120)
        res["route"] = "official + yt-dlp" if off else "yt-dlp"
    elif off:
        res["errors"].append("yt-dlp: " + clean((err.strip().splitlines() or ["no result"])[-1], 300))
    else:
        res["errors"].append("yt-dlp: " + clean((err.strip().splitlines() or ["no result"])[-1], 300))
        code, out, err = run([sys.executable, "-m", "gallery_dl", "--range", "1-10", "-D", str(d / "media"), "--write-metadata", idn["url"]], 300)
        got = [p for p in (d / "media").iterdir() if p.suffix.lower() in IMAGE_EXT | VIDEO_EXT]
        if code == 0 and got:
            res["route"] = "gallery-dl"
            for j in sorted((d / "media").glob("*.json")):
                try:
                    g = json.loads(j.read_text())
                    res["meta"] = {k: v for k, v in {
                        "title": clean(g.get("title") or g.get("content") or g.get("description"), 300),
                        "description": clean(g.get("content") or g.get("description") or g.get("caption"), 5000),
                        "uploader": (g.get("author") or {}).get("name") if isinstance(g.get("author"), dict) else g.get("author") or g.get("username") or g.get("fullname"),
                        "upload_date": str(g.get("date") or ""), "like_count": g.get("favorite_count") or g.get("likes") or g.get("score"),
                        "comment_count": g.get("reply_count") or g.get("num_comments"), "repost_count": g.get("retweet_count"),
                        "view_count": g.get("view_count"), "items_in_post": g.get("count")}.items() if v not in (None, "", [])}
                    break
                except Exception:
                    pass
        else:
            res["errors"].append("gallery-dl: " + clean((err.strip().splitlines() or ["no result"])[-1], 300))
            og, e = og_fetch(idn["url"], d)
            if og:
                res["route"], res["meta"] = "page", enrich(og["meta"])
            else:
                res["errors"].append(e)
    if idn["platform"] == "Other":
        try:
            raw = http_get(idn["url"], 5_000_000)
            if b"<" in raw[:4000]:
                (d / "media" / "page.html").write_bytes(raw)
                res["platform"], res["kind"] = "Web page", "article or page"
        except Exception as e:
            res["errors"].append("page text: " + clean(getattr(e, "reason", e), 120))
    return finish(d, res, idn)


def finish(d, res, idn):
    for p in sorted((d / "media").iterdir()):
        ext = p.suffix.lower()
        if ext in VIDEO_EXT:
            res["media"].append({"path": str(p), "type": "video"})
        elif ext in AUDIO_EXT:
            res["media"].append({"path": str(p), "type": "audio"})
        elif ext in IMAGE_EXT:
            thumb = any(p.stem == Path(m["path"]).stem for m in res["media"] if m["type"] == "video") or \
                    any(v.stem == p.stem for v in (d / "media").iterdir() if v.suffix.lower() in VIDEO_EXT)
            res["media"].append({"path": str(p), "type": "thumbnail" if thumb else "image"})
        elif ext == ".vtt":
            res["subs"] = str(p)
        elif p.name == "page.html":
            res["media"].append({"path": str(p), "type": "document", "doc_kind": "html", "label": "Web page"})
    for j in (d / "media").glob("*.json"):
        j.unlink()
    res["ok"] = bool(res["meta"]) or bool(res["media"])
    has_av = any(m["type"] in ("video", "audio") for m in res["media"])
    if res.get("expects_video") and not has_av:
        for m in res["media"]:
            m["type"] = "thumbnail" if m["type"] == "image" else m["type"]
    real = has_av or (not res.get("expects_video") and any(m["type"] == "image" and "og-image" not in m["path"] for m in res["media"])) or \
           any(m["type"] == "document" for m in res["media"])
    text_only = res["route"] == "official" and not res.get("expects_video") and not res["media"]
    if res["platform"] == "YouTube" and not real and not (res.get("meta") or {}).get("title"):
        try:  # YouTube's own embed details: allowed, no sign-in
            oe = json.loads(http_get("https://www.youtube.com/oembed?format=json&url=" + urllib.parse.quote(res.get("url") or "", safe=""), 200000, 15))
            res["meta"] = dict(res.get("meta") or {}, title=oe.get("title"), uploader=oe.get("author_name"), channel_url=oe.get("author_url"),
                               thumbnail=oe.get("thumbnail_url"), details_from="YouTube oEmbed (title, channel and thumbnail only)")
        except Exception as e:
            res["errors"].append("YouTube embed details: " + clean(getattr(e, "reason", e), 80))
    res["next"] = "" if text_only else blocked_advice(res["platform"], res["errors"] + ([idn["note"]] if idn["note"] else []), bool(real))
    if text_only:
        res["note"] = "Text-only post: there is no picture or video to study."
    return save(d, "fetch.json", res)


def add(d, files):
    d = Path(d); (d / "media").mkdir(parents=True, exist_ok=True)
    fp = d / "fetch.json"
    res = json.loads(fp.read_text()) if fp.exists() else {"url": "", "platform": "Local file", "kind": "unknown", "ok": True,
                                                         "route": "attached", "media": [], "meta": {}, "errors": []}
    n = len(res["media"])
    for f in files:
        src = Path(f)
        if not src.is_file():
            res["errors"].append(f"not found: {f}")
            continue
        n += 1
        dst = d / "media" / f"add{n:02d}-{re.sub(r'[^A-Za-z0-9._-]', '_', src.name)[-60:]}"
        shutil.copy2(src, dst)
        ent = media_entry(dst, True)
        ent["name"] = src.name
        res["media"].append(ent)
    res["ok"] = True
    if res["route"] == "none":
        res["route"] = "attached"
    if res["platform"] == "Local file" and res["kind"] == "unknown" and res["media"]:
        kinds = {m.get("label") or m["type"].capitalize() for m in res["media"]}
        res["kind"] = kinds.pop() if len(kinds) == 1 else "files"
    return save(d, "fetch.json", res)


def save(d, name, obj):
    Path(d, name).write_text(json.dumps(obj, ensure_ascii=False, indent=1))
    return obj


def ts(sec):
    sec = max(0, float(sec)); h, m, s = int(sec // 3600), int(sec % 3600 // 60), int(sec % 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


def probe(path):
    code, out, _ = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(path)], 60)
    try:
        j = json.loads(out)
    except Exception:
        return {}
    v = next((s for s in j.get("streams", []) if s.get("codec_type") == "video" and s.get("disposition", {}).get("attached_pic") != 1), {})
    a = next((s for s in j.get("streams", []) if s.get("codec_type") == "audio"), {})
    rot = 0
    for sd in v.get("side_data_list") or []:
        rot = abs(int(sd.get("rotation", 0) or 0))
    w, h = v.get("width"), v.get("height")
    if rot in (90, 270) and w and h:
        w, h = h, w
    fr = v.get("avg_frame_rate", "0/1").split("/")
    fps = round(float(fr[0]) / float(fr[1]), 2) if len(fr) == 2 and float(fr[1] or 0) else None
    return {"duration": round(float(j.get("format", {}).get("duration") or v.get("duration") or 0), 2), "width": w, "height": h, "fps": fps,
            "video_codec": v.get("codec_name"), "has_audio": bool(a), "audio_codec": a.get("codec_name"),
            "size_mb": round(int(j.get("format", {}).get("size") or 0) / 1e6, 1)}


def extra_frames(video, outdir, times, prefix, labels=None):
    """Frames at fixed times (hook frames, chapter starts)."""
    out = []
    for n, t in enumerate(times, 1):
        f = outdir / f"{prefix}{n:02d}.jpg"
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", str(video), "-frames:v", "1", "-vf", "scale='min(960,iw)':-2", "-q:v", "3", str(f)], 60)
        if f.exists():
            out.append({"file": f.name, "t": round(t, 1), "time": ts(t) + (f" {labels[n - 1]}" if labels else "")})
    return out


def key_frames(video, outdir, pr, cap):
    from PIL import Image, ImageChops, ImageStat
    dur = pr.get("duration") or 0
    if cap <= 0:
        return []
    cand = outdir / "_cand"; cand.mkdir(parents=True, exist_ok=True)
    fps = 2.0 if dur <= 150 else max(300.0 / dur, 0.02)
    run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vf", f"fps={fps:.5f},scale=160:-2", "-q:v", "6", str(cand / "c%05d.jpg")], 1200)
    files = sorted(cand.glob("c*.jpg"))
    if not files:
        return []
    small = [Image.open(f).convert("L") for f in files]
    diffs = [0.0] + [ImageStat.Stat(ImageChops.difference(small[k], small[k - 1])).mean[0] for k in range(1, len(small))]
    times = [min(k / fps + 0.5 / fps, max(dur - 0.05, 0)) for k in range(len(files))]
    bright = [ImageStat.Stat(im).mean[0] for im in small]
    thr, picked = 10.0, []
    while True:
        picked, last = [], None
        for k in range(len(small)):
            if bright[k] < 8 and len(small) > 3:
                continue
            if last is None or ImageStat.Stat(ImageChops.difference(small[k], small[last])).mean[0] > thr:
                picked.append(k); last = k
        if len(picked) <= cap or thr > 80:
            break
        thr *= 1.25
    picked = picked[:cap] if len(picked) > cap else picked
    want = min(cap, max(6, min(12, int(dur / 2) + 1))) if dur > 2 else 1
    if len(picked) < want:
        step = len(small) / want
        for q in range(want):
            k = min(int(q * step + step / 2), len(small) - 1)
            if all(abs(k - p) > step / 3 for p in picked):
                picked.append(k)
        picked = sorted(set(picked))[:cap]
    frames = []
    for n, k in enumerate(picked, 1):
        out = outdir / f"f{n:02d}.jpg"
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{times[k]:.2f}", "-i", str(video), "-frames:v", "1", "-vf", "scale='min(960,iw)':-2", "-q:v", "3", str(out)], 60)
        if out.exists():
            frames.append({"file": out.name, "t": round(times[k], 1), "time": ts(times[k]), "change": round(diffs[k], 1)})
    shutil.rmtree(cand, ignore_errors=True)
    cuts = sum(1 for x in diffs if x > 25)
    return frames, {"sampled_every_s": round(1 / fps, 2), "strong_cuts": cuts, "cuts_per_min": round(cuts / dur * 60, 1) if dur else None}


def vision_mod():
    here = str(Path(__file__).resolve().parent)
    if here not in sys.path:
        sys.path.insert(0, here)
    import lens_vision
    return lens_vision


def look(video, sub, pr, cap, detail, opts, notes, label):
    """AI frame picking (shots, picker, labels, captions). None means: use the simple picker."""
    try:
        V = vision_mod()
    except Exception as e:
        notes.append(f"{label}: picture models not available ({clean(e, 80)}); simple frame picker used")
        return None
    if V.mode(opts, detail) == "off" or cap <= 0:
        return None
    try:
        got = V.look_video(Path(video), sub, pr, cap, detail, opts, log=print)
    except Exception as e:
        notes.append(f"{label}: picture models failed ({clean(e, 140)}); simple frame picker used")
        shutil.rmtree(Path(sub) / "_vis", ignore_errors=True)
        return None
    if not got:
        notes.append(f"{label}: picture models not downloaded (offline?); simple frame picker used")
    elif got["vision"].get("note"):
        notes.append(f"{label}: {got['vision']['note']}")
    return got


def credentials_of(path):
    try:
        return vision_mod().credentials(path)
    except Exception as e:
        return {"state": "not checked", "wording": f"Content Credentials were not checked ({clean(e, 80)})."}


def loudness_curve(path, minutes=30, points=240):
    """Short-term loudness over time (LUFS, momentary), for the timeline chart."""
    code, _, err = run(["ffmpeg", "-nostats", "-hide_banner", "-v", "verbose", "-i", str(path), "-t", str(int(minutes * 60)), "-vn",
                        "-af", "ebur128=framelog=verbose", "-f", "null", "-"], 600)
    vals = [(float(t), max(-70.0, float(m))) for t, m in re.findall(r"\bt:\s*([\d.]+)\s+TARGET:.*?\bM:\s*(-?[\d.]+)", err)]
    if len(vals) < 4:
        return None
    end = vals[-1][0]
    n = min(points, len(vals))
    step = end / n
    out = []
    for k in range(n):
        seg = [m for t, m in vals if k * step <= t < (k + 1) * step]
        out.append(round(10 * math.log10(sum(10 ** (m / 10) for m in seg) / len(seg)), 1) if seg else -70.0)
    return {"step_s": round(step, 3), "lufs": out}


AI_TEXT = re.compile(r"\bmade with a[il]\b|\bai[- ]generated\b|\b(?:generated|created|imagined) (?:with|by|using) a[il]\b|#aiart\b|#aigenerated\b|#midjourney\b|#sora\b|#veo\d?\b|#runway\w*\b|#kling\w*\b|#stablediffusion\b|#dalle\w*\b", re.I)


def sheets(frames, outdir, prefix):
    from PIL import Image, ImageDraw
    if not frames:
        return []
    first = Image.open(outdir / frames[0]["file"])
    portrait = first.height > first.width * 1.15
    cols, rows = (5, 2) if portrait else (3, 4)
    tw = 288 if portrait else 480
    th = int(tw * first.height / first.width)
    out = []
    for s in range(0, len(frames), cols * rows):
        part = frames[s:s + cols * rows]
        r = math.ceil(len(part) / cols)
        sheet = Image.new("RGB", (cols * tw, r * (th + 26)), (18, 18, 20))
        dr = ImageDraw.Draw(sheet)
        for k, f in enumerate(part):
            im = Image.open(outdir / f["file"]).convert("RGB")
            im.thumbnail((tw, th))
            x, y = (k % cols) * tw, (k // cols) * (th + 26)
            sheet.paste(im, (x + (tw - im.width) // 2, y + 26 + (th - im.height) // 2))
            dr.text((x + 6, y + 7), f"{f['file']}  {f.get('time', '')}"[:int(tw / 6.2)], fill=(245, 193, 92))
        name = f"{prefix}sheet{len(out) + 1}.jpg"
        sheet.save(outdir / name, quality=82)
        out.append(name)
    return out


def vtt_lines(path):
    lines, last = [], None
    for block in re.split(r"\n\s*\n", Path(path).read_text(encoding="utf-8", errors="ignore")):
        m = re.search(r"(\d+):(\d\d):(\d\d)[.,]\d+\s+-->|(\d\d):(\d\d)[.,]\d+\s+-->", block)
        if not m:
            continue
        t = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + int(m.group(3)) if m.group(1) else int(m.group(4)) * 60 + int(m.group(5))
        text = " ".join(l for l in block.splitlines() if "-->" not in l and not l.strip().isdigit())
        text = clean(re.sub(r"<[^>]+>", "", html.unescape(text)))
        if text and text != last:
            if last and text.startswith(last):
                lines[-1]["text"] = text
            else:
                lines.append({"t": t, "time": ts(t), "text": text})
            last = text
    return lines


def transcribe(video, work, pr, model, lang=None, minutes=30):
    wav = work / "audio.wav"
    limit = int(minutes * 60)
    run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-t", str(limit), "-vn", "-ac", "1", "-ar", "16000", str(wav)], 600)
    if not wav.exists():
        return None, "no audio could be read"
    try:
        from faster_whisper import WhisperModel
    except Exception:
        return None, "speech-to-text not installed (pip install faster-whisper)"
    try:
        if model == "small" and (pr.get("duration") or 0) > 900:
            model = "base"
        wm = WhisperModel({"turbo": "large-v3-turbo"}.get(model, model), device="cpu", compute_type="int8")
        import wave, numpy as np
        with wave.open(str(wav)) as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        segs, info = wm.transcribe(pcm, vad_filter=True, beam_size=5, language=lang or None)
        lines = [{"t": int(s.start), "time": ts(s.start), "text": s.text.strip()} for s in segs if s.text.strip()]
        note = f"speech-to-text ({model}), language {info.language} ({info.language_probability:.0%})" if lines else "no speech found: music or sounds only"
        if (pr.get("duration") or 0) > limit:
            note += f", first {limit // 60} minutes only"
        words = sum(len(l["text"].split()) for l in lines)
        spoken = min(pr.get("duration") or limit, limit)
        return {"language": info.language, "lines": lines, "source": "speech-to-text", "words": words,
                "words_per_minute": round(words / spoken * 60) if spoken else None}, note
    except Exception as e:
        return None, f"speech-to-text failed: {clean(e, 200)}"
    finally:
        wav.unlink(missing_ok=True)


def on_screen(v, path, d, fx, opts, notes, label):
    """Read the text written on the video and merge it with what was heard and the platform's captions."""
    try:
        here = str(Path(__file__).resolve().parent)
        if here not in sys.path:
            sys.path.insert(0, here)
        import lens_ocr, lens_audio
    except Exception as e:
        notes.append(f"{label}: on-screen text was not read ({clean(e, 80)}); Claude reads it from the frames")
        return
    L = v.get("listen") or {}
    scripts = []
    for l in L.get("languages") or []:
        sc = lens_audio.EXPECT.get(l["code"])
        if sc and sc not in scripts:
            scripts.append(sc)
    if not scripts:
        sc = lens_audio._main_script(" ".join(str((fx.get("meta") or {}).get(k) or "") for k in ("title", "description")))
        scripts = [sc] if sc else []
    try:
        ocr = lens_ocr.read_video(path, scripts, max_calls=int(opts.get("ocr_looks") or 240), name=Path(str(path)).name)
    except Exception as e:
        notes.append(f"{label}: on-screen text reading failed ({clean(e, 100)}); Claude reads it from the frames")
        return
    for x in ocr.get("notes") or []:
        notes.append(f"{label}: {x}")
    caps = (v.get("captions") or {}).get("lines") or ((v.get("transcript") or {}).get("lines") if (v.get("transcript") or {}).get("source") == "platform captions" else None)
    meta = fx.get("meta") or {}
    meta_text = " ".join(str(meta.get(k) or "") for k in ("title", "description"))
    if L.get("file"):
        v["fused"] = lens_audio.fuse(L["file"], ocr, caps, meta_text=meta_text)
    v["on_screen_text"] = {"lines": len(ocr.get("lines") or []), "readers": ocr.get("readers"), "seconds_taken": ocr.get("seconds_taken"),
                           "screen_recording": ocr.get("screen_recording"), "interface_set_aside": ocr.get("interface_lines"),
                           "interface": (ocr.get("interface") or [])[:15], "platform_labels": ocr.get("platform_labels"),
                           "ai_labels": ocr.get("ai_content_labels") or [],
                           "items": (ocr.get("lines") or [])[:400] if not L.get("file") else "in audio.json (ocr_lines, said, captions_vs_speech)"}


def hear(path, d, k, pr, stt, lang, minutes, opts, notes, label):
    """Listen to one video or sound file. New listener first; the simple one is the fallback. Returns (listen summary, transcript)."""
    opts = opts or {}
    try:
        here = str(Path(__file__).resolve().parent)
        if here not in sys.path:
            sys.path.insert(0, here)
        import lens_audio
    except Exception as e:
        lens_audio = None
        notes.append(f"{label}: full listening is not available ({clean(e, 80)}); simple speech-to-text used")
    if lens_audio:
        try:
            L = lens_audio.listen(path, d, k, stt=stt, lang=lang, minutes=minutes, speakers=opts.get("speakers") or "auto",
                                  sounds=(opts.get("sounds") or "on") != "off", track=opts.get("audio_track"), frames_dir=d / "frames",
                                  engine_pref=opts.get("engine") or "auto", hints=opts.get("hint_words"),
                                  separate=opts.get("separate") or "auto", cloud=opts.get("cloud"))
        except Exception as e:
            L = None
            notes.append(f"{label}: listening failed ({clean(e, 160)}); simple speech-to-text used")
        if L is not None:
            for x in L.get("notes") or []:
                notes.append(f"{label}: {x}")
            if not L.get("file"):
                notes.append(f"{label}: {L.get('note')}")
                return None, None
            lines = L.pop("lines", [])
            tr = {"language": (L.get("languages") or [{}])[0].get("code"), "lines": lines, "source": "speech-to-text", "words": L.get("words"),
                  "words_per_minute": L.get("words_per_minute")} if lines else None
            return L, tr
    tr, note = transcribe(Path(path), d, pr, "small" if stt in ("auto", "large") else stt, lang, minutes)
    notes.append(f"{label}: {note}")
    return None, tr


def loudness(video):
    code, out, err = run(["ffmpeg", "-v", "info", "-i", str(video), "-t", "600", "-vn", "-af", "volumedetect", "-f", "null", "-"], 300)
    m, x = re.search(r"mean_volume:\s*(-?[\d.]+)", err), re.search(r"max_volume:\s*(-?[\d.]+)", err)
    return {"mean_db": float(m.group(1)), "max_db": float(x.group(1)), "silent": float(x.group(1)) < -50} if m and x else {}


def sound_picture(path, fdir, name):
    """One picture of a sound file: loudness wave on top, pitch map below. Lets Claude see where speech, music and silence sit."""
    out = fdir / name
    code, _, _ = run(["ffmpeg", "-v", "error", "-y", "-t", "1800", "-i", str(path), "-filter_complex",
                      "[0:a]aformat=channel_layouts=mono,asplit[a][b];[a]showwavespic=s=1200x220:colors=#f5c15c[w];"
                      "[b]showspectrumpic=s=1200x380:legend=0:scale=log[s];[w][s]vstack", "-frames:v", "1", "-q:v", "4", str(out)], 240)
    return name if code == 0 and out.exists() else None


def study(d, cap=None, stt="auto", lang=None, detail="standard", minutes=30, opts=None):
    from PIL import Image
    d = Path(d)
    fx = json.loads((d / "fetch.json").read_text())
    fdir = d / "frames"; fdir.mkdir(exist_ok=True)
    dcap = {"quick": 0, "standard": 12, "deep": 40}.get(detail, 12) if cap is None else cap
    cap = {"quick": 0, "standard": 24, "deep": 60}.get(detail, 24) if cap is None else cap
    st = {"detail": detail, "videos": [], "images": [], "notes": []}
    heard = 0
    opts = dict(opts or {})
    if opts.get("hints", "on") != "off":
        try:
            here = str(Path(__file__).resolve().parent)
            if here not in sys.path:
                sys.path.insert(0, here)
            import lens_audio
            opts["hint_words"] = lens_audio.word_hints(fx.get("meta") or {})
        except Exception:
            pass
    chapters = (fx.get("meta") or {}).get("chapters") or []
    vids = [m for m in fx["media"] if m["type"] == "video"]
    for n, m in enumerate(vids, 1):
        pr = probe(m["path"])
        pre = f"v{n}_" if len(vids) > 1 else ""
        sub = fdir / f"v{n}" if len(vids) > 1 else fdir
        sub.mkdir(exist_ok=True)
        capv = cap if (pr.get("duration") or 0) < 1200 else max(cap, 36)
        seen = look(m["path"], sub, pr, capv, detail, opts, st["notes"], f"video {n}")
        if seen:
            frames, pace = seen["frames"], seen["pace"]
        else:
            got = key_frames(Path(m["path"]), sub, pr, capv)
            frames, pace = got if got else ([], {})
        v = {"file": m["path"], **pr, "frames_dir": str(sub), "frames": frames, "pace": pace, "sheets": sheets(frames, sub, pre)}
        if seen:
            v["vision"] = vision_mod().summary(seen["vision"], sub)
        if detail != "quick":
            v["credentials"] = credentials_of(m["path"])
        dur = pr.get("duration") or 0
        if dur > 1:
            v["hook_frames"] = extra_frames(Path(m["path"]), sub, [t for t in (0.2, 1.5, 3.0) if t < dur], "h")
            v["sheets"] = sheets(v["hook_frames"], sub, pre + "hook") + v["sheets"]
        if n == 1 and chapters and cap > 0:
            pick = chapters[:20]
            v["chapter_frames"] = extra_frames(Path(m["path"]), sub, [min(c["start"] + 1.5, max(dur - 0.5, 0)) for c in pick], "c", [c["title"][:28] for c in pick])
            v["sheets"] += sheets(v["chapter_frames"], sub, pre + "chapter")
        if pr.get("has_audio"):
            v["audio"] = loudness(m["path"])
            if detail != "quick" and not v["audio"].get("silent"):
                v["loudness_curve"] = loudness_curve(m["path"], minutes)
            if stt != "off" and not v["audio"].get("silent"):
                heard += 1
                v["listen"], tr = hear(m["path"], d, heard, pr, stt, lang, minutes, opts, st["notes"], f"video {n}")
                if tr:
                    v["transcript"] = tr
            if n == 1 and fx.get("subs") and Path(fx["subs"]).exists():
                lines = vtt_lines(fx["subs"])
                words = sum(len(l["text"].split()) for l in lines)
                caps = {"lines": lines, "source": "platform captions", "words": words, "words_per_minute": round(words / dur * 60) if dur else None}
                if v.get("transcript"):
                    v["captions"] = caps  # the platform's own captions, kept beside what was heard
                else:
                    v["transcript"] = caps
        else:
            st["notes"].append(f"video {n}: no sound track")
        if (opts or {}).get("ocr", "on") != "off" and detail != "quick":
            on_screen(v, m["path"], d, fx, opts, st["notes"], f"video {n}")
        st["videos"].append(v)
    k = 0
    for m in fx["media"]:
        if m["type"] not in ("image", "thumbnail"):
            continue
        try:
            im = Image.open(m["path"])
            im.seek(0)
            im = im.convert("RGB")
        except Exception as e:
            st["notes"].append(f"could not open {Path(m['path']).name}: {clean(e, 80)}")
            continue
        k += 1
        name = f"{'t' if m['type'] == 'thumbnail' else 'i'}{k:02d}.jpg"
        w, h = im.size
        im.thumbnail((1600, 1600))
        im.save(fdir / name, quality=88)
        row = {"file": name, "kind": m["type"], "width": w, "height": h, "from": Path(m["path"]).name}
        try:
            row["details"] = files_mod().image_facts(m["path"])
        except Exception:
            pass
        if detail != "quick" and m["type"] == "image":
            row["credentials"] = credentials_of(m["path"])
        st["images"].append(row)
    pics_v = [fdir / i["file"] for i in st["images"] if i["kind"] == "image"]
    if pics_v and detail != "quick":
        try:
            V = vision_mod()
            if V.mode(opts, detail) != "off":
                seen_i = V.look_images(pics_v, detail, opts, log=print)
                for i in st["images"]:
                    if seen_i.get(i["file"]):
                        i["vision"] = seen_i[i["file"]]
                if seen_i.get("_style"):
                    st["images_style"] = seen_i["_style"]
        except Exception as e:
            st["notes"].append(f"pictures: picture models failed ({clean(e, 120)}); Claude describes them from the pictures")
    for m in fx["media"]:
        if m["type"] == "audio":
            pr = probe(m["path"])
            a = {"file": m["path"], **pr}
            an = len(st.get("audios", [])) + 1
            a["audio"] = loudness(m["path"])
            a["picture"] = sound_picture(m["path"], fdir, f"a{an:02d}_sound.jpg") if dcap > 0 else None
            if stt != "off" and not a["audio"].get("silent"):
                heard += 1
                a["listen"], tr = hear(m["path"], d, heard, pr, stt, lang, minutes, opts, st["notes"], f"sound file {an}")
                if tr:
                    a["transcript"] = tr
            st.setdefault("audios", []).append(a)
    mt = fx.get("meta") or {}
    ai_words = sorted({x.group(0) for x in AI_TEXT.finditer(" ".join(str(mt.get(k) or "") for k in ("title", "description")) + " " + " ".join(f"#{t}" for t in mt.get("tags") or []))})
    if ai_words:
        st["ai_words_in_post"] = ai_words[:10]
    docs = [m for m in fx["media"] if m["type"] == "document"]
    if docs:
        lf = files_mod()
        st["documents"] = []
        for n, m in enumerate(docs, 1):
            info = lf.study_file(m["path"], d, n, dcap, opts or {})
            info["name"] = m.get("name") or re.sub(r"^add\d+-", "", Path(m["path"]).name)
            info["sheets"] = sheets(info["pictures"], fdir, f"d{n:02d}_") if info.get("pictures") else []
            for sub in info.get("inside") or []:
                sub["sheets"] = sheets(sub["pictures"], fdir, sub["pictures"][0]["file"].split("_")[0] + "_") if sub.get("pictures") else []
            st["documents"].append(info)
    if not vids and fx.get("subs") and Path(fx["subs"]).exists():
        st["captions_only"] = {"lines": vtt_lines(fx["subs"]), "source": "platform captions"}
        st["notes"].append(f"no video file, but platform captions were read: {len(st['captions_only']['lines'])} lines")
    pics = [{"file": i["file"], "time": ""} for i in st["images"] if i["kind"] == "image"]
    st["image_sheets"] = sheets(pics, fdir, "img") if len(pics) > 1 else []
    save(d, "study.json", st)
    print(f"platform: {fx['platform']} · route: {fx['route']} · detail: {detail} · media: {len(vids)} video, {len(st['images'])} image, "
          f"{len(st.get('audios', []))} audio, {len(st.get('documents', []))} file")
    def heard_lines(L, pad="  "):
        if not L:
            return
        langs = ", ".join(f"{l['name']} {l['share']:.0%} ({l['confidence_word']})" for l in L.get("languages") or []) or "no words heard"
        print(f"{pad}heard: {ts(L['heard_s'])} of {ts(L['duration_s'])} · language: {langs} · two languages mixed: {'yes' if L.get('code_mix') else 'no'} · "
              f"speakers: {L.get('speakers') or 'not separated'} · {L.get('segments', 0)} parts, {L.get('low_confidence', 0)} unclear · {L.get('seconds_taken')} s")
        if L.get("model"):
            print(f"{pad}  engines: {L['model']}")
        print(f"{pad}  read: {L['file']}" + (f"   look at: {fdir / L['picture']}" if L.get("picture") else ""))
        tl = L.get("timeline") or []
        if tl:
            print(f"{pad}  sound: " + " · ".join(f"{ts(t['start'])}–{ts(t['end'])} {t['label']}" for t in tl[:14]) + (f" · and {len(tl) - 14} more" if len(tl) > 14 else ""))
        if L.get("subtitles_in_file"):
            print(f"{pad}  subtitles stored in the file: {L['subtitles_in_file']} track(s), text is in the same json")
        if (L.get("tracks") or 1) > 1:
            print(f"{pad}  this file has {L['tracks']} sound tracks; one was heard (--audio-track N picks another)")
        for w in L.get("warnings") or []:
            print(f"{pad}  warning: {w}")
        for nh in L.get("not_heard") or []:
            print(f"{pad}  not heard: {ts(nh['start'])}–{ts(nh['end'])}, {nh['reason']}")
    for v in st["videos"]:
        tr = v.get("transcript")
        print(f"video {v.get('duration')}s {v.get('width')}x{v.get('height')} · {len(v['frames'])} key frames · "
              f"sound: {'none' if not v.get('has_audio') else 'silent' if v.get('audio', {}).get('silent') else 'yes'} · "
              f"words: {('%d lines, %s words/min (%s)' % (len(tr['lines']), tr.get('words_per_minute'), tr['source'])) if tr else 'none'}"
              f" · cuts/min: {v.get('pace', {}).get('cuts_per_min')}")
        print("  look at:", ", ".join(str(Path(v["frames_dir"]) / s) for s in v["sheets"]))
        vs = v.get("vision")
        if vs:
            top = lambda xs: ", ".join(f"{x['label']} {x['share']:.0%}" for x in (xs or [])[:3]) or "unsure"
            sty = vs.get("style") or {}
            print(f"  picture: {vs['shots']} shot(s) ({vs['shots_method']}) · kind: {top(vs.get('kind'))}" +
                  (f" · framing: {top(vs.get('framing'))}" if vs.get("framing") else "") +
                  f" · look: {sty.get('brightness_word')}, {sty.get('contrast_word')} contrast, {sty.get('colour_word')} colour, {sty.get('warmth_word')}" +
                  (f" · movement: {top(vs.get('movement'))}" if vs.get("movement") else "") +
                  (f" · captions on {vs['captioned_frames']} frame(s)" if vs.get("captioned_frames") else "") +
                  (f" · people seen at once, at most: {vs['people_max']}" if vs.get("people_max") is not None else "") + f" · {vs.get('seconds')} s")
            print(f"    read: {vs['file']} (frame captions, objects, shot list; search: lens.py find <dir> \"words\")")
        cr = v.get("credentials")
        if cr and cr.get("state") not in (None, "none", "not checked"):
            print(f"  content credentials: {cr['wording']}")
        heard_lines(v.get("listen"))
        ost = v.get("on_screen_text")
        if ost:
            fz = v.get("fused") or {}
            print(f"  on screen: {ost['lines']} text line(s) read in {ost.get('seconds_taken')} s" +
                  (f" · {ost.get('interface_set_aside')} app-interface line(s) set aside" + (" (screen recording)" if ost.get("screen_recording") else "")
                   if ost.get("interface_set_aside") else "") +
                  (f" · {fz.get('mid_screen_captions')} caption(s) above the bottom" if fz.get("mid_screen_captions") else "") +
                  (f" · {fz.get('translated_subtitles')} caption line(s) in another language than the speech" if fz.get("translated_subtitles") else "") +
                  (f" · merged 'what is said': {fz.get('said')} lines (audio.json → said)" if fz else ""))
        if (v.get("fused") or {}).get("verdict"):
            print(f"  language verdict: {v['fused']['verdict']}")
        for lab in (v.get("on_screen_text") or {}).get("ai_labels") or []:
            print(f"  AI label on screen: '{lab['label']}' (first at {ts(lab['first_seen']) if lab.get('first_seen') is not None else '?'}): {lab['meaning']}")
        if (v.get("fused") or {}).get("platform_dub"):
            print(f"  AI-translated voice: the app labels it '{v['fused']['platform_dub']}' (audio.json → platform_dub); report the voice as a platform dub")
        if v.get("captions"):
            print(f"  platform captions: {len(v['captions']['lines'])} lines, kept in study.json beside what was heard")
    if st["image_sheets"]:
        print("  look at:", ", ".join(str(fdir / s) for s in st["image_sheets"]))
    if st["images"]:
        print("  images:", ", ".join(str(fdir / i["file"]) for i in st["images"]))
        for i in st["images"]:
            vi = i.get("vision") or {}
            if vi.get("caption") or vi.get("kind"):
                print(f"    {i['file']}: {vi.get('kind') or ''}" + (f" · {vi['caption']}" if vi.get("caption") else "") +
                      (f" · objects: {', '.join(o['label'] for o in (vi.get('objects') or [])[:8])}" if vi.get("objects") else ""))
            cr = i.get("credentials") or {}
            if cr.get("state") not in (None, "none", "not checked"):
                print(f"    {i['file']} content credentials: {cr['wording']}")
    if st.get("ai_words_in_post"):
        print("  AI words in the post text: " + ", ".join(st["ai_words_in_post"]) + " (the creator's own words; not proof either way)")
    for a in st.get("audios", []):
        tr = a.get("transcript")
        print(f"audio {a.get('duration')}s · words: {len(tr['lines']) if tr else 0} lines" + (f" · look at: {fdir / a['picture']}" if a.get("picture") else ""))
        heard_lines(a.get("listen"))
    def show(x, pad="  "):
        f = x.get("facts") or {}
        size = " · ".join(f"{k}: {f[k] if not isinstance(f[k], list) else len(f[k])}" for k in ("pages", "slides", "sheets", "rows", "columns", "files", "messages", "tables", "cells", "sections") if f.get(k) not in (None, ""))
        dg = x.get("digest") or {}
        print(f"{pad}file: {x.get('path_in_archive') or x.get('name') or x['file']} · {x['label']} · {x['size_kb']} KB" + (f" · {size}" if size else "") + (f" · {dg['words']} words" if dg else ""))
        if x.get("text_file"):
            print(f"{pad}  read: {x['text_file']}")
        if x.get("sheets"):
            print(f"{pad}  look at: " + ", ".join(str(fdir / s) for s in x["sheets"]) + f"  (single pictures: {fdir}/{x['pictures'][0]['file'].split('_')[0]}_*.jpg)")
        if x.get("sensitive"):
            print(f"{pad}  private data found (never copy the values): " + ", ".join(f"{s['count']} × {s['what']}" for s in x["sensitive"]))
        for w in x.get("warnings") or []:
            print(f"{pad}  warning: {w}")
        for sub in x.get("inside") or []:
            show(sub, pad + "    ")
    for x in st.get("documents", []):
        show(x)
    if fx.get("next"):
        print("  next:", fx["next"])
    for x in st["notes"] + fx.get("errors", []):
        print("  note:", x)
    print("details: fetch.json (caption, counts, comments) and study.json (frame times, transcript, file facts)")
    return st


CSS = """
@page { size: A4; margin: 15mm 14mm 16mm; }
* { box-sizing: border-box; }
body { font-family: 'Noto Sans', 'Noto Sans Devanagari', 'Noto Sans Arabic', 'Noto Sans CJK JP', 'Segoe UI', Roboto, Helvetica, Arial, 'Noto Color Emoji', sans-serif;
  color: #1c1c21; font-size: 10.5pt; line-height: 1.5; margin: 0; }
.cover { background: #0f0f12; color: #fff; padding: 18px 20px; border-left: 6px solid #f5c15c; }
.cover .k { color: #f5c15c; font-size: 8.5pt; letter-spacing: .16em; text-transform: uppercase; }
.cover h1 { font-size: 19pt; line-height: 1.25; margin: 6px 0 8px; }
.cover a { color: #9cc7ff; word-break: break-all; font-size: 8.5pt; text-decoration: none; }
.top { display: flex; gap: 14px; margin-top: 12px; align-items: flex-start; }
.top .pic { flex: 0 0 34%; } .top .pic img { width: 100%; border: 1px solid #ddd; display: block; }
.top .facts { flex: 1; }
table { border-collapse: collapse; width: 100%; }
.facts td, .tbl td, .tbl th { border-bottom: 1px solid #e3e1da; padding: 4px 6px; vertical-align: top; text-align: left; font-size: 9.5pt; }
.facts td:first-child { color: #6b6a65; width: 32%; white-space: nowrap; }
.tbl th { background: #f4f1e8; font-weight: 600; }
h2 { font-size: 13pt; margin: 18px 0 6px; padding-bottom: 3px; border-bottom: 2px solid #f5c15c; break-after: avoid; }
p { margin: 0 0 7px; white-space: pre-wrap; } ul { margin: 0 0 7px; padding-left: 18px; } li { margin-bottom: 3px; }
.sum { background: #fbf6e6; border: 1px solid #ecd9a0; padding: 10px 12px; margin-top: 12px; }
.row { display: flex; gap: 10px; padding: 8px 0; border-bottom: 1px solid #e3e1da; break-inside: avoid; }
.row .l { flex: 0 0 23%; } .row .l img { width: 100%; display: block; border: 1px solid #ddd; }
.row .l.p { flex: 0 0 13%; } .row .l.np { display: none; } .top .pic.p { flex: 0 0 24%; }
table, .sum { break-inside: avoid; }
.row .t { font-weight: 700; color: #8a6410; font-size: 9.5pt; margin-bottom: 3px; }
.row .r { flex: 1; font-size: 9.5pt; } .row .r div { margin-bottom: 3px; } .lab { color: #6b6a65; font-weight: 600; }
.grid { display: flex; flex-wrap: wrap; gap: 6px; } .grid figure { margin: 0; break-inside: avoid; }
.grid img { width: 100%; display: block; border: 1px solid #ddd; } .grid figcaption { font-size: 7.5pt; color: #6b6a65; }
.tags span { display: inline-block; background: #f4f1e8; border: 1px solid #e3e1da; padding: 1px 7px; margin: 0 4px 4px 0; font-size: 9pt; }
.cover { display: flex; gap: 14px; align-items: center; } .cover .tx { flex: 1; min-width: 0; } .cover .qr { flex: 0 0 74px; } .cover .qr img { width: 74px; display: block; }
.glance { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; } .glance div { flex: 1 1 22%; border: 1px solid #e3e1da; padding: 6px 8px; break-inside: avoid; }
.glance b { display: block; font-size: 8pt; color: #6b6a65; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; } .glance span { font-size: 10.5pt; }
.links a { color: #1a56a6; word-break: break-all; } .row .t a { color: #8a6410; }
figure.wide { margin: 4px auto 8px; break-inside: avoid; } figure.wide img { width: 100%; display: block; border: 1px solid #ddd; }
figure.wide figcaption { font-size: 9pt; color: #555; margin-top: 3px; text-align: center; }
.unclear { color: #8a8a8a; font-style: italic; }
pre { background: #f7f5ee; border: 1px solid #e3e1da; padding: 7px 9px; margin: 0 0 7px; font-family: 'DejaVu Sans Mono', 'Noto Sans Mono', Consolas, monospace;
  font-size: 8pt; line-height: 1.4; white-space: pre-wrap; word-break: break-word; break-inside: avoid; }
figure.chart { margin: 6px 0 10px; break-inside: avoid; } figure.chart svg { width: 100%; height: auto; display: block; }
figure.chart figcaption { font-size: 8.5pt; color: #6b6a65; margin-top: 2px; }
.mbox { background: #f7f5ee; border: 1px solid #e3e1da; border-left: 4px solid #8a6410; padding: 8px 12px; margin-top: 14px; break-inside: avoid; }
.mbox b { display: block; margin-bottom: 4px; } .mbox ul { margin: 0; } .mbox li { font-size: 9pt; }
.foot { margin-top: 18px; padding-top: 6px; border-top: 1px solid #e3e1da; color: #6b6a65; font-size: 8pt; }
"""


def data_uri(path, width):
    from PIL import Image
    try:
        im = Image.open(path).convert("RGB")
        im.thumbnail((width, width * 2))
        b = io.BytesIO(); im.save(b, "JPEG", quality=72)
        return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()
    except Exception:
        return ""


def find_frame(d, name):
    for p in [d / "frames" / name, d / name] + list((d / "frames").glob(f"*/{name}")):
        if p.is_file():
            return p
    return None


IMAGE_WIDTHS = {"small": 35, "third": 33, "half": 50, "medium": 70, "large": 85, "full": 100}


def image_pct(v):
    """Section picture width: small, third, half, medium, large, full, or a percent (20-100). Default full."""
    if v in (None, ""):
        return 100
    if isinstance(v, str) and v.strip().lower() in IMAGE_WIDTHS:
        return IMAGE_WIDTHS[v.strip().lower()]
    try:
        return max(20, min(100, int(float(str(v).strip().rstrip("%")))))
    except ValueError:
        return 100


LICENCES = [("whisper", "Whisper (OpenAI): MIT"), ("indic", "IndicConformer (AI4Bharat): MIT"), ("omni", "Omnilingual ASR (Meta): Apache 2.0"),
            ("qwen", "Qwen3-ASR: Apache 2.0"), ("sensevoice", "SenseVoice: FunASR model licence"), ("cohere", "Cohere Transcribe Arabic: Apache 2.0"),
            ("pp-ocr", "PP-OCRv5 (RapidOCR): Apache 2.0"), ("tesseract", "Tesseract: Apache 2.0"), ("transnetv2", "TransNetV2: MIT"),
            ("siglip 2", "SigLIP 2 (Google): Apache 2.0"), ("florence-2", "Florence-2 (Microsoft): MIT"), ("uvr", "UVR MDX-Net vocal model: no stated licence (downloaded, not shipped)")]


def _study(d):
    try:
        return json.loads((Path(d) / "study.json").read_text(encoding="utf-8"))
    except Exception:
        return {}


def timeline_svg(v):
    """One chart per video: shots, kind of sound, and loudness over time."""
    dur = float(v.get("duration") or 0)
    if dur <= 1:
        return ""
    vi = {}
    if v.get("vision"):
        try:
            vi = json.loads(Path(v["vision"]["file"]).read_text(encoding="utf-8"))
        except Exception:
            vi = {}
    tl = (v.get("listen") or {}).get("timeline") or []
    lc = v.get("loudness_curve") or {}
    if not (vi.get("shots") or tl or lc.get("lufs")):
        return ""
    e = lambda x: html.escape(str(x))
    x0, x1 = 70, 692
    X = lambda t: x0 + (x1 - x0) * min(max(float(t), 0), dur) / dur
    P, y, said = [], 6, []
    lab = lambda yy, t: P.append(f"<text x='4' y='{yy}' font-size='10' fill='#6b6a65'>{e(t)}</text>")
    if vi.get("shots"):
        lab(y + 13, "Shots")
        for k, sh in enumerate(vi["shots"]):
            P.append(f"<rect x='{X(sh['start']):.1f}' y='{y}' width='{max(X(sh['end']) - X(sh['start']), 0.8):.1f}' height='18' fill='{'#f5c15c' if k % 2 == 0 else '#b8892e'}'/>")
        said.append(f"{len(vi['shots'])} shots ({vi.get('shots_method', '')})")
        y += 28
    if tl:
        lab(y + 13, "Sound")
        tot = {}
        def colour(l):
            l = str(l).lower()
            return ("#9b7fd1", "speech with music") if "speech" in l and "music" in l else ("#f5c15c", "speech") if "speech" in l else \
                   ("#6f9fd8", "music") if "music" in l or "sing" in l else ("#e3e1da", "silence") if "silen" in l else ("#a3a3a3", "other sounds")
        for t in tl:
            c, name = colour(t.get("label"))
            tot[name] = tot.get(name, 0) + max(0.0, float(t["end"]) - float(t["start"]))
            P.append(f"<rect x='{X(t['start']):.1f}' y='{y}' width='{max(X(t['end']) - X(t['start']), 0.8):.1f}' height='18' fill='{c}'/>")
        lx = x0
        for name in tot:
            c = colour(name)[0]
            P.append(f"<rect x='{lx}' y='{y + 22}' width='9' height='9' fill='{c}'/><text x='{lx + 12}' y='{y + 30}' font-size='9' fill='#6b6a65'>{e(name)} {tot[name] / dur:.0%}</text>")
            lx += 14 + 7 * len(name) + 30
        said.append("sound: " + ", ".join(f"{n} {v / dur:.0%}" for n, v in sorted(tot.items(), key=lambda kv: -kv[1])))
        y += 40
    if lc.get("lufs"):
        lab(y + 13, "Loudness")
        h, st = 50, float(lc.get("step_s") or dur / len(lc["lufs"]))
        Y = lambda m: y + h - h * (min(max(m, -60.0), 0.0) + 60.0) / 60.0
        pts = " ".join(f"{X((k + 0.5) * st):.1f},{Y(m):.1f}" for k, m in enumerate(lc["lufs"]))
        P.append(f"<rect x='{x0}' y='{y}' width='{x1 - x0}' height='{h}' fill='#faf8f2'/>")
        P.append(f"<line x1='{x0}' x2='{x1}' y1='{Y(-23):.1f}' y2='{Y(-23):.1f}' stroke='#d9d4c4' stroke-dasharray='3 3'/>")
        P.append(f"<text x='{x0 + 3}' y='{Y(-23) - 2:.1f}' font-size='8' fill='#9a9588'>-23 LUFS</text>")
        P.append(f"<polyline points='{pts}' fill='none' stroke='#8a6410' stroke-width='1.3'/>")
        peak = max(range(len(lc["lufs"])), key=lambda k: lc["lufs"][k])
        said.append(f"loudest near {ts((peak + 0.5) * st)}")
        y += h + 6
    step = next((s_ for s_ in (1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600) if dur / s_ <= 8), 3600)
    P.append(f"<line x1='{x0}' x2='{x1}' y1='{y}' y2='{y}' stroke='#c9c4b5'/>")
    t = 0
    while t <= dur + 0.01:
        P.append(f"<line x1='{X(t):.1f}' x2='{X(t):.1f}' y1='{y}' y2='{y + 4}' stroke='#c9c4b5'/><text x='{X(t):.1f}' y='{y + 14}' font-size='9' fill='#6b6a65' text-anchor='middle'>{ts(t)}</text>")
        t += step
    hgt = y + 18
    aria = "Timeline chart of the video: " + "; ".join(said) + "."
    return (f"<figure class='chart'><svg viewBox='0 0 700 {hgt}' role='img' aria-label='{e(aria)}' xmlns='http://www.w3.org/2000/svg'>"
            f"<title>{e(aria)}</title>{''.join(P)}</svg><figcaption>{e(aria)}</figcaption></figure>")


def measured_lines(d):
    """Plain lines on how this study was made: which engines and models, what was skipped, and the model licences."""
    st = _study(d)
    if not st:
        return []
    out, names = [], []
    vids = st.get("videos") or []
    for n, v in enumerate(vids, 1):
        pre = f"Video {n}: " if len(vids) > 1 else ""
        vs = v.get("vision")
        if vs:
            out.append(f"{pre}{len(v.get('frames') or [])} frames picked from {vs.get('candidates')} candidates with SigLIP 2 (one per shot, then the most "
                       f"different sharp frames, no near copies); {vs['shots']} shot(s) found by {vs['shots_method']}.")
            if vs.get("captioned_frames"):
                out.append(f"{pre}machine captions and object lists on {vs['captioned_frames']} frame(s) by Florence-2 base. Words about people's gender, age, "
                           "looks, ethnicity or mood are rewritten neutrally, and nobody is identified; people are only counted.")
            names += vs.get("models") or []
        elif v.get("frames"):
            out.append(f"{pre}{len(v['frames'])} frames picked by picture change (picture models off or not available).")
        L = v.get("listen")
        if L:
            cloud = " A cloud engine was used with the user's own key." if "cloud-" in str(L.get("model")) else " Everything was heard on this machine."
            out.append(f"{pre}speech: {L.get('model') or 'speech engines'}; heard {ts(L.get('heard_s') or 0)} of {ts(L.get('duration_s') or 0)}.{cloud}")
            names.append(str(L.get("model") or ""))
        elif v.get("transcript"):
            out.append(f"{pre}words: {v['transcript'].get('source')}.")
        ost = v.get("on_screen_text")
        if ost and ost.get("readers"):
            out.append(f"{pre}on-screen text: {', '.join(ost['readers'])}.")
            names += ost["readers"]
        cr = v.get("credentials")
        if cr:
            out.append(f"{pre}Content Credentials (C2PA): " + ("none found (most files carry none, so this says nothing either way)." if cr.get("state") == "none" else f"{cr.get('state')}."))
    imgs = [i for i in st.get("images") or [] if i.get("vision")]
    if imgs:
        cap = sum(1 for i in imgs if i["vision"].get("caption"))
        out.append(f"Pictures: {len(imgs)} labelled by SigLIP 2" + (f", {cap} captioned by Florence-2 base (neutral wording about people)" if cap else "") + ".")
        names += ["SigLIP 2"] + (["Florence-2"] if cap else [])
    for a in st.get("audios") or []:
        if a.get("listen"):
            out.append(f"Sound file: {a['listen'].get('model') or 'speech engines'}.")
            names.append(str(a["listen"].get("model") or ""))
    if st.get("documents"):
        out.append(f"Files: {len(st['documents'])} read for text, page pictures and facts (private values are counted, never copied).")
    skip = [x for x in st.get("notes") or [] if re.search(r"not used|failed|not available|not downloaded|skipped|only\b|simple", x, re.I)]
    for x in skip[:4]:
        out.append("Limited: " + clean(x, 220))
    low = " ".join(names).lower()
    lic = [t for k, t in LICENCES if k in low]
    if lic:
        out.append("Model licences: " + "; ".join(lic) + ".")
    return [x[:1].upper() + x[1:] for x in out]


def build_html(d):
    d = Path(d)
    r = json.loads((d / "report.json").read_text(encoding="utf-8"))
    e = lambda x: html.escape(str(x if x is not None else ""))
    src = r.get("source") or {}
    allow = set(r.get("show_frames") or [])
    is_file = r.get("report_type") == "file"
    thing = "file" if is_file else "post"
    def img(name, w):
        if not name or name not in allow:
            return ""
        p = find_frame(d, name)
        return data_uri(p, w) if p else ""
    def tall(name):
        from PIL import Image
        try:
            im = Image.open(find_frame(d, name)); return " p" if im.height > im.width * 1.15 else ""
        except Exception:
            return ""
    H = [f"<!doctype html><html lang='{e(r.get('language') or 'en')}'><head><meta charset='utf-8'><title>{e(r.get('title'))}</title><style>{CSS}</style></head><body>"]
    H.append(f"<div class='cover'><div class='tx'><div class='k'>{e(src.get('platform') or ('File' if is_file else 'Post'))} · {e(src.get('kind') or 'study')} · Link Lens report</div><h1 dir='auto'>{e(r.get('title'))}</h1>")
    if src.get("url"):
        H.append(f"<a href='{e(src['url'])}'>{e(src['url'])}</a>")
    H.append("</div>")
    if src.get("url"):
        try:
            import segno
            H.append(f"<div class='qr'><img alt='QR code that opens the link' src='{segno.make(src['url'], error='m').svg_data_uri(scale=4, border=1, dark='#ffffff', light=None)}'></div>")
        except Exception:
            pass
    H.append("</div>")
    def tlink(row):
        t, u = e(row.get("time")), src.get("url") or ""
        m = re.match(r"\s*(?:(\d+):)?(\d+):(\d\d)", str(row.get("time") or ""))
        if m and re.search(r"youtube\.com|youtu\.be", u):
            sec = int(m.group(1) or 0) * 3600 + int(m.group(2)) * 60 + int(m.group(3))
            return f"<a href='{e(u + ('&' if '?' in u else '?') + f't={sec}s')}'>{t}</a>"
        return t
    facts = "".join(f"<tr><td>{e(k)}</td><td dir='auto'>{e(v)}</td></tr>" for k, v in (r.get("facts") or {}).items() if v not in (None, ""))
    cov = img(r.get("cover_frame"), 520)
    alt = e(r.get("alt_text") or f"Picture from the {thing}")
    if facts or cov:
        H.append("<div class='top'>" + (f"<div class='pic{tall(r.get('cover_frame'))}'><img alt='{alt}' src='{cov}'></div>" if cov else "") + f"<div class='facts'><table class='facts'>{facts}</table></div></div>")
    if r.get("summary"):
        H.append(f"<div class='sum' dir='auto'><b>{e(r.get('summary_label') or 'In short.')}</b> {e(r['summary'])}</div>")
    if r.get("glance"):
        H.append("<div class='glance'>" + "".join(f"<div><b>{e(g.get('label'))}</b><span dir='auto'>{e(g.get('value'))}</span></div>" for g in r["glance"]) + "</div>")
    def section(s):
        out = [f"<h2 dir='auto'>{e(s.get('heading'))}</h2>"]
        if s.get("text"):
            out += [f"<p dir='auto'>{e(p)}</p>" for p in str(s["text"]).split("\n\n")]
        if s.get("bullets"):
            out.append("<ul>" + "".join(f"<li dir='auto'>{e(b)}</li>" for b in s["bullets"]) + "</ul>")
        if s.get("code"):
            out.append(f"<pre dir='ltr'>{e(str(s['code'])[:6000])}</pre>")
        if s.get("image"):
            pct = image_pct(s.get("image_width"))
            u = img(s["image"], max(360, int(1400 * pct / 100)))
            if u:
                cap = f"<figcaption dir='auto'>{e(clean(s['image_caption'], 300))}</figcaption>" if s.get("image_caption") else ""
                out.append(f"<figure class='wide' style='width:{pct}%'><img alt='{e(clean(s.get('image_alt') or 'Picture for this section', 200))}' src='{u}'>{cap}</figure>")
        if s.get("links"):
            out.append("<ul class='links'>" + "".join(f"<li><a href='{e(l.get('url'))}'>{e(l.get('label') or 'Link')}</a></li>" for l in s["links"] if str(l.get("url", "")).startswith("http")) + "</ul>")
        if s.get("tags"):
            out.append("<div class='tags'>" + "".join(f"<span>{e(t)}</span>" for t in s["tags"]) + "</div>")
        t = s.get("table")
        if t:
            out.append("<table class='tbl'><tr>" + "".join(f"<th>{e(c)}</th>" for c in t.get("cols", [])) + "</tr>" +
                       "".join("<tr>" + "".join(f"<td dir='auto'>{e(c)}</td>" for c in row) + "</tr>" for row in t.get("rows", [])) + "</table>")
        return "".join(out)
    secs = r.get("sections") or []
    tl = r.get("timeline") or []
    after = r.get("timeline_after", 1)
    for k, s in enumerate(secs[:after]):
        H.append(section(s))
    stj = _study(d)
    if r.get("chart", True) and not is_file:
        charts = [c for c in (timeline_svg(v) for v in (stj.get("videos") or [])[:3]) if c]
        if charts:
            H.append(f"<h2>{e(r.get('chart_heading') or 'The video over time')}</h2>" + "".join(charts))
    if tl:
        H.append(f"<h2>{e(r.get('timeline_heading') or ('Part by part' if is_file else 'Scene by scene'))}</h2>")
        for row in tl:
            u = img(row.get("frame"), 360)
            left = f"<div class='l{tall(row.get('frame'))}'><img alt='{e(clean(row.get('seen') or ('Picture of this part of the file' if is_file else 'Frame from the video'), 140))}' src='{u}'></div>" if u else "<div class='l np'></div>"
            labs = r.get("timeline_labels") or {}
            body = "".join(f"<div dir='auto'><span class='lab'>{e(labs.get(key) or lab)}:</span> {e(row[key])}</div>" for key, lab in
                           ((("seen", "Shows"), ("heard", "Says"), ("text", "Key details"), ("note", "Note")) if is_file else
                            (("seen", "You see"), ("heard", "You hear"), ("text", "Text on screen"), ("note", "Note"))) if row.get(key))
            H.append(f"<div class='row'>{left}<div class='r'><div class='t'>{tlink(row)}</div>{body}</div></div>")
    for s in secs[after:]:
        H.append(section(s))
    gal = [g for g in (r.get("gallery") or []) if img(g.get("frame") if isinstance(g, dict) else g, 10)]
    if gal:
        H.append(f"<h2>{e(r.get('gallery_heading') or f'Pictures from the {thing}')}</h2><div class='grid'>")
        per = 4 if len(gal) > 3 else max(len(gal), 2)
        for g in gal:
            g = g if isinstance(g, dict) else {"frame": g}
            H.append(f"<figure style='width:calc({100 / per:.2f}% - 6px)'><img alt='{e(clean(g.get('alt') or g.get('caption') or f'Picture from the {thing}', 140))}' src='{img(g['frame'], 420)}'><figcaption dir='auto'>{e(g.get('caption') or '')}</figcaption></figure>")
        H.append("</div>")
    ml = measured_lines(d) if r.get("measured", True) else []
    if ml:
        H.append(f"<div class='mbox'><b>{e(r.get('measured_heading') or 'How this was measured')}</b><ul>" + "".join(f"<li>{e(x)}</li>" for x in ml) + "</ul></div>")
    if r.get("limits"):
        H.append(f"<h2 dir='auto'>{e(r.get('limits_heading') or 'How this was read, and its limits')}</h2><ul>" + "".join(f"<li dir='auto'>{e(x)}</li>" for x in r["limits"]) + "</ul>")
    H.append(f"<div class='foot' dir='auto'>{e(r.get('footer') or ('Study report made with BVT Link Lens. It describes the file; it is not a copy of it, and what the file says is not checked fact. Pictures are small reference thumbnails. Private values found in the file are left out on purpose.' if is_file else 'Study report made with BVT Link Lens. It describes the post; it is not a copy of it, and what the post claims is not checked fact. Pictures are small reference thumbnails. Counts are as shown on the day of the study.'))}"
             f"{' · ' + e(r['date']) if r.get('date') else ''}</div></body></html>")
    return "".join(H)


def to_pdf(html_path, pdf_path):
    tried = []
    try:
        from playwright.sync_api import sync_playwright
        import glob
        with sync_playwright() as p:
            exes = [None] + sorted(glob.glob("/opt/pw-browsers/chromium-*/chrome-linux*/chrome"), reverse=True)
            for exe in exes:
                try:
                    b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
                    pg = b.new_page()
                    # the report is built offline: only the local page and embedded pictures may load
                    pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:", "data:", "about:")) else r.abort())
                    pg.goto(Path(html_path).resolve().as_uri())
                    kw = dict(path=str(pdf_path), format="A4", print_background=True, prefer_css_page_size=True)
                    try:
                        pg.pdf(tagged=True, outline=True, **kw)
                        eng = "chromium, tagged"
                    except TypeError:
                        pg.pdf(**kw)
                        eng = "chromium"
                    b.close()
                    return eng
                except Exception as e:
                    tried.append(f"playwright: {clean(e, 80)}")
    except Exception as e:
        tried.append(f"playwright: {clean(e, 80)}")
    for exe in ("chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "chrome", "msedge",
                "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", r"C:\Program Files\Google\Chrome\Application\chrome.exe"):
        if shutil.which(exe) or Path(exe).is_file():
            code, _, err = run([exe, "--headless=new", "--no-sandbox", "--disable-gpu", f"--print-to-pdf={pdf_path}", "--no-pdf-header-footer", Path(html_path).resolve().as_uri()], 120)
            if Path(pdf_path).is_file() and Path(pdf_path).stat().st_size > 1000:
                return exe
            tried.append(f"{exe}: {clean(err, 80)}")
    try:
        from weasyprint import HTML
        HTML(filename=str(html_path)).write_pdf(str(pdf_path))
        return "weasyprint"
    except Exception as e:
        tried.append(f"weasyprint: {clean(e, 80)}")
    if shutil.which("wkhtmltopdf"):
        run(["wkhtmltopdf", "-q", "--enable-local-file-access", "-s", "A4", str(html_path), str(pdf_path)], 120)
        if Path(pdf_path).is_file() and Path(pdf_path).stat().st_size > 1000:
            return "wkhtmltopdf"
    print("no PDF engine worked:", "; ".join(tried))
    return None


def export(d, fmt, opts=None):
    d = Path(d)
    r = json.loads((d / "report.json").read_text(encoding="utf-8"))
    tl = r.get("timeline") or []
    if fmt in ("srt", "vtt", "txt"):
        here = str(Path(__file__).resolve().parent)
        if here not in sys.path:
            sys.path.insert(0, here)
        import lens_audio
        src = d / "audio.json"
        if not src.exists():
            sys.exit("no audio.json in this folder: run study first")
        tr = opts.get("translation") if opts else None
        out = d / (f"heard.{fmt}" if not tr else f"heard-{json.loads(Path(tr).read_text(encoding='utf-8')).get('lang', 'tr')}{'-only' if opts.get('only') else ''}.{fmt}")
        out.write_text(lens_audio.to_subtitles(src, fmt, tr, bool(opts.get("only"))), encoding="utf-8")
        return out
    if fmt == "csv":
        out = d / "timeline.csv"
        with open(out, "w", newline="", encoding="utf-8-sig") as f:
            w = csv.writer(f)
            w.writerow(["time", "you_see", "you_hear", "text_on_screen", "note"])
            for row in tl:
                w.writerow([row.get(k, "") for k in ("time", "seen", "heard", "text", "note")])
        return out
    src = r.get("source") or {}
    L = [f"# {r.get('title', '')}", "", f"{src.get('platform', '')} · {src.get('kind', '')} · {src.get('url', '')}", ""]
    if r.get("facts"):
        L += ["| | |", "|---|---|"] + [f"| {k} | {str(v).replace('|', '/')} |" for k, v in r["facts"].items()] + [""]
    if r.get("summary"):
        L += [f"**In short.** {r['summary']}", ""]
    for g in r.get("glance") or []:
        L.append(f"- **{g.get('label')}:** {g.get('value')}")
    def sec(s):
        o = ["", f"## {s.get('heading', '')}", ""]
        if s.get("text"):
            o += [s["text"], ""]
        o += [f"- {b}" for b in s.get("bullets") or []]
        if s.get("code"):
            o += ["", "```", str(s["code"]), "```"]
        if s.get("tags"):
            o.append(" ".join(s["tags"]))
        o += [f"- {l.get('label')}: {l.get('url')}" for l in s.get("links") or []]
        t = s.get("table")
        if t:
            o += ["| " + " | ".join(map(str, t.get("cols", []))) + " |", "|" + "---|" * len(t.get("cols", []))]
            o += ["| " + " | ".join(str(c).replace("|", "/") for c in row) + " |" for row in t.get("rows", [])]
        return o
    secs, after = r.get("sections") or [], r.get("timeline_after", 1)
    for s in secs[:after]:
        L += sec(s)
    if tl:
        L += ["", f"## {r.get('timeline_heading') or 'Scene by scene'}", ""]
        for row in tl:
            L.append(f"- **{row.get('time', '')}** " + " ".join(f"*{lab}:* {row[k]}" for k, lab in (("seen", "See"), ("heard", "Hear"), ("text", "Text"), ("note", "Note")) if row.get(k)))
    for s in secs[after:]:
        L += sec(s)
    ml = measured_lines(d) if r.get("measured", True) else []
    if ml:
        L += ["", "## How this was measured", ""] + [f"- {x}" for x in ml]
    if r.get("limits"):
        L += ["", "## How this was read, and its limits", ""] + [f"- {x}" for x in r["limits"]]
    out = d / "report.md"
    out.write_text("\n".join(L) + "\n", encoding="utf-8")
    return out


def _audio_mods():
    here = str(Path(__file__).resolve().parent)
    if here not in sys.path:
        sys.path.insert(0, here)
    import lens_audio
    return lens_audio, lens_audio.asr_mod()


def bench(path, lang=None, seconds=60.0):
    """Time every speech engine on the first `seconds` of voice in a file. Prints how many times faster than real time each one is."""
    A, asr = _audio_mods()
    import tempfile
    tmp = Path(tempfile.mkdtemp(prefix="lens-bench-"))
    ok, err = A.prepare(path, tmp / "b.wav")
    if not ok:
        sys.exit(f"could not read the sound: {err}")
    x = A.load(tmp / "b.wav")
    spans = A.speech_spans(x)
    keep, tot = [], 0.0
    for a, b in spans:
        if tot >= seconds:
            break
        b = min(b, a + seconds - tot)
        keep.append((a, b)); tot += b - a
    if not keep:
        sys.exit("no voice found in this file")
    print(f"voice used: {tot:.0f} s · CPU cores: {os.cpu_count()}")
    t = time.time(); m = A.whisper("small")
    l, p, _ = m.detect_language(A.clip(x, keep[0][0], min(keep[0][1], keep[0][0] + 30)))
    lang = lang or l
    print(f"language check (whisper small): {A.LANG.get(l, l)} {p:.0%} · {time.time() - t:.1f} s including loading")
    rows = [("whisper small", lambda: A.transcribe_run(A.whisper("small"), x, lang, keep, 5)),
            ("whisper large-v3-turbo", lambda: A.transcribe_run(A.whisper("turbo"), x, lang, keep, 2))]
    if asr and lang in asr.INDIC:
        rows.append(("IndicConformer 600M", lambda: asr.engine("indic").transcribe(x, keep, lang)))
    if asr:
        rows.append(("Omnilingual ASR 300M", lambda: asr.engine("omni").transcribe(x, keep, lang)))
    for name, fn in rows:
        try:
            fn() if "whisper" not in name else None  # load once, outside the timing
        except Exception:
            pass
        t = time.time()
        try:
            segs = fn()
        except Exception as e:
            print(f"  {name:24} failed: {clean(e, 80)}")
            continue
        dt = time.time() - t
        text = " ".join(s["text"] for s in segs)
        print(f"  {name:24} {dt:6.1f} s · {tot / max(dt, 0.01):5.1f}× real time · {clean(text, 90)}")
    shutil.rmtree(tmp, ignore_errors=True)


def edit_distance(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def error_rates(ref, hyp):
    """Character and word error rate after removing punctuation and case."""
    import unicodedata
    n = lambda t: " ".join(re.sub(r"[^\w\s]|_", " ", unicodedata.normalize("NFC", t).lower()).split())
    r, h = n(ref), n(hyp)
    cer = edit_distance(r.replace(" ", ""), h.replace(" ", "")) / max(1, len(r.replace(" ", "")))
    wer = edit_distance(r.split(), h.split()) / max(1, len(r.split()))
    return round(cer, 3), round(wer, 3)


CN_D = {"零": 0, "〇": 0, "一": 1, "二": 2, "两": 2, "兩": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9}
CN_U = {"十": 10, "百": 100, "千": 1000, "万": 10 ** 4, "萬": 10 ** 4, "亿": 10 ** 8, "億": 10 ** 8}


def _cn_number(run_):
    if all(c in CN_D for c in run_):
        return "".join(str(CN_D[c]) for c in run_)  # read digit by digit, like 二零二六
    total, section, num = 0, 0, 0
    for c in run_:
        if c in CN_D:
            num = CN_D[c]
        else:
            u = CN_U[c]
            if u >= 10 ** 4:
                total += (section + num) * u
                section = 0
            else:
                section += (num or 1) * u
            num = 0
    return str(total + section + num)


AR_MARKS = re.compile("[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]")


def fair_text(t, lang=None):
    """Spelling-neutral form for fair scoring: any digits as 0-9, Chinese number words as digits, Arabic without
    vowel marks and with one form of alef, ya and ta marbuta."""
    import unicodedata
    t = unicodedata.normalize("NFKC", str(t))
    t = "".join(str(unicodedata.digit(c)) if c.isdigit() and not c.isascii() and unicodedata.category(c) == "Nd" else c for c in t)
    t = re.sub(f"[{''.join(CN_D)}{''.join(CN_U)}]+", lambda m: _cn_number(m.group(0)), t)
    t = AR_MARKS.sub("", t)
    t = re.sub("[\u0622\u0623\u0625\u0671]", "\u0627", t).replace("\u0649", "\u064a").replace("\u0629", "\u0647")
    t = t.replace("\u0624", "\u0648").replace("\u0626", "\u064a")
    return t


def evaluate(folder, engine="auto", lang=None, stt="auto"):
    """Error rate of the listener on pairs of files: clip.wav (or any sound) beside clip.txt with the true words."""
    A, _ = _audio_mods()
    import tempfile
    rows = []
    for ref in sorted(Path(folder).glob("*.txt")):
        snd = next((p for p in ref.parent.glob(ref.stem + ".*") if p.suffix.lower() in A.AUDIO_EXT | VIDEO_EXT), None)
        if not snd:
            continue
        work = Path(tempfile.mkdtemp(prefix="lens-eval-"))
        t = time.time()
        r = A.listen(snd, work, stt=stt, lang=lang, speakers="off", sounds=False, engine_pref=engine)
        dt = time.time() - t
        j = json.loads(Path(r["file"]).read_text(encoding="utf-8")) if r.get("file") else {"segments": [], "languages": []}
        hyp = " ".join(s["text"] for s in j.get("segments", []) if s.get("text"))
        rt = ref.read_text(encoding="utf-8")
        cer, wer = error_rates(rt, hyp)
        lg = (j.get("languages") or [{}])[0].get("code")
        fc, fw = error_rates(fair_text(rt, lg), fair_text(hyp, lg))
        eng = sorted({s.get("engine") for s in j.get("segments", []) if s.get("engine")})
        rows.append({"file": snd.name, "language": lg, "engine": eng, "cer": cer, "wer": wer, "cer_fair": fc, "wer_fair": fw,
                     "seconds": round(dt, 1), "heard": hyp[:200]})
        print(f"  {snd.name:28} {str(lg):5} CER {cer:6.1%} (fair {fc:6.1%})  WER {wer:6.1%} (fair {fw:6.1%})  {dt:5.1f} s  {', '.join(eng)}")
        shutil.rmtree(work, ignore_errors=True)
    if not rows:
        sys.exit("no pairs found: put clip.wav (or .mp3, .opus ...) beside clip.txt with the true words")
    out = Path(folder) / "eval.json"
    mean = lambda k: round(sum(r[k] for r in rows) / len(rows), 3)
    out.write_text(json.dumps({"engine": engine, "rows": rows, "mean_cer": mean("cer"), "mean_wer": mean("wer"), "mean_cer_fair": mean("cer_fair"),
                               "mean_wer_fair": mean("wer_fair"),
                               "fair_means": "digits in any script as 0-9, Chinese number words as digits, Arabic without vowel marks and with one form "
                                             "of alef, ya and ta marbuta (both texts treated the same way)"}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"mean CER {mean('cer'):.1%} (fair {mean('cer_fair'):.1%}) · mean WER {mean('wer'):.1%} (fair {mean('wer_fair'):.1%}) · saved {out}")
    return rows


def doctor():
    import importlib, datetime
    rows = []
    def add(state, name, note=""):
        rows.append((state, name, note))
    add("ok" if sys.version_info >= (3, 9) else "miss", "python", sys.version.split()[0])
    for exe in ("ffmpeg", "ffprobe"):
        add("ok" if shutil.which(exe) else "miss", exe, "" if shutil.which(exe) else "videos cannot be studied without it")
    for mod, why in (("PIL", "needed for frames and the PDF"), ("yt_dlp", "direct fetch of posts"), ("gallery_dl", "image posts"),
                     ("faster_whisper", "speech-to-text"), ("segno", "QR code in the PDF"), ("playwright", "best PDF engine")):
        try:
            m = importlib.import_module(mod)
            note = ""
            if mod == "yt_dlp":
                v = m.version.__version__
                try:
                    y, mo, da = (int(x) for x in v.split(".")[:3])
                    age = (datetime.date.today() - datetime.date(y, mo, da)).days
                    note = f"{v}, {age} days old" + (": update it (pip install -U yt-dlp)" if age > 45 else "")
                    add("warn" if age > 45 else "ok", mod, note)
                    continue
                except Exception:
                    note = v
            add("ok", mod, note)
        except Exception:
            add("warn" if mod in ("segno", "gallery_dl", "playwright") else "miss", mod, f"not installed: {why}")
    for mod, why in (("pypdfium2", "PDF files and page pictures"), ("openpyxl", "Excel files")):
        try:
            importlib.import_module(mod)
            add("ok", mod)
        except Exception:
            add("warn", mod, f"not installed: {why}")
    try:
        importlib.import_module("sherpa_onnx")
        here = str(Path(__file__).resolve().parent)
        if here not in sys.path:
            sys.path.insert(0, here)
        import lens_audio
        have = [k for k, (_, files) in lens_audio.MODELS.items() if all((lens_audio.CACHE / f).exists() for f in files)]
        add("ok", "sherpa_onnx", f"speaker turns and sound tags; models ready: {len(have)}/3" + ("" if len(have) == 3 else " (the rest download on first use, about 75 MB, no account needed)"))
    except Exception:
        add("warn", "sherpa_onnx", "not installed: no speaker turns and no music / applause / laughter labels (pip install sherpa-onnx)")
    try:
        here = str(Path(__file__).resolve().parent)
        if here not in sys.path:
            sys.path.insert(0, here)
        import lens_asr, lens_audio
        importlib.import_module("onnxruntime")
        root = lens_audio.CACHE / "asr"
        for key, m in lens_asr.MODELS.items():
            have = (root / key / ".verified").exists()
            add("ok", f"{key} model", m["name"] + (": ready" if have else f": downloads on first use, about {m['mb']} MB, no account") +
                (f" ({m['licence']})" if key == "uvr" else ""))
    except Exception:
        add("warn", "specialist engines", "onnxruntime missing: Indian languages and rare languages fall back to Whisper (pip install onnxruntime)")
    try:
        import lens_cloud
        st = lens_cloud.status()
        add("ok", "cloud engines", f"off unless you choose --cloud (now: {lens_cloud.mode()}); keys present: " +
            ", ".join(f"{lens_cloud.PROVIDERS[k]['name']} {'yes' if v else 'no'}" for k, v in st.items()))
    except Exception:
        add("warn", "cloud engines", "lens_cloud.py missing beside lens.py")
    try:
        importlib.import_module("mcp")
        add("ok", "mcp", "Link Lens can run as an MCP server (python3 lens_mcp.py)")
    except Exception:
        add("warn", "mcp", "not installed: no MCP server (pip install mcp)")
    try:
        V = vision_mod()
        importlib.import_module("onnxruntime")
        for name, state, lic in V.doctor_rows():
            add("ok" if state == "ready" or "first use" in state else "warn", name, f"{state} ({lic})")
    except Exception as e:
        add("warn", "picture models", f"not available ({clean(e, 60)}): frames are picked by picture change only")
    try:
        import lens_translate as T
        for name, state, lic in T.doctor_rows():
            add("ok" if state == "ready" or "first use" in state or state.startswith("llama") else "warn", name, f"{state} ({lic})")
    except Exception as e:
        add("warn", "translator", f"not available ({clean(e, 60)}): Claude translates in the chat")
    try:
        importlib.import_module("rapidocr")
        import lens_ocr as O
        v6 = O.have_v6()
        add("ok" if v6 or os.environ.get("LENS_OCR", "").lower() == "fast" else "warn", "rapidocr",
            "on-screen text: PP-OCRv6 small text finder and Latin/Chinese/Japanese reader, PP-OCRv5 readers for other scripts (about 8 MB each, on first use)"
            if v6 else "older than 3.10 or LENS_OCR=fast: the PP-OCRv5 models are used (pip install -U \"rapidocr>=3.10\" for the more exact PP-OCRv6 ones)")
        try:
            importlib.import_module("bidi")
            add("ok", "python-bidi", "Arabic and other right-to-left text on screen")
        except Exception:
            add("warn", "python-bidi", "not installed: Arabic text on screen cannot be read (pip install python-bidi)")
    except Exception:
        add("warn", "rapidocr", "not installed: on-screen text is read by Claude from the frames only (pip install \"rapidocr>=3.10\" onnxruntime python-bidi)")
    add("ok" if shutil.which("deno") else "warn", "deno", "found: yt-dlp can solve YouTube's JavaScript" if shutil.which("deno") else
        "not installed: on the user's own computer, YouTube downloads need Deno (https://deno.com) and yt-dlp-ejs")
    lo = shutil.which("soffice") or shutil.which("libreoffice")
    add("ok" if lo else "warn", "libreoffice", "" if lo else "not installed: old Office files (.doc .xls .ppt .odt) cannot be read, and Word and PowerPoint files get no page pictures")
    add("ok" if shutil.which("tesseract") else "warn", "tesseract", "" if shutil.which("tesseract") else "not installed: scanned pages are read from their pictures only")
    js = "deno" if shutil.which("deno") else "node" if shutil.which("node") else ""
    add("ok" if js else "warn", "javascript runtime", js or "none: YouTube needs Deno or Node 22+")
    import glob
    pdf = "chromium (playwright)" if glob.glob("/opt/pw-browsers/chromium-*/chrome-linux*/chrome") or glob.glob(str(Path.home() / ".cache/ms-playwright/chromium-*")) else \
          next((x for x in ("chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "chrome", "msedge", "wkhtmltopdf") if shutil.which(x)), "")
    add("ok" if pdf else "warn", "pdf engine", pdf or "none found: install Playwright Chromium, Chrome, WeasyPrint or wkhtmltopdf")
    if shutil.which("fc-list"):
        fl = run(["fc-list", ":", "family"], 30)[1].lower()
        miss = [n for n, k in (("Devanagari", "devanagari"), ("Arabic", "arabic"), ("CJK", "cjk"), ("emoji", "emoji")) if k not in fl]
        add("warn" if miss else "ok", "fonts", ("missing: " + ", ".join(miss) + " (those scripts may print as boxes)") if miss else "Indic, Arabic, CJK and emoji fonts found")
    reach = {}
    for name, u in (("YouTube", "https://www.youtube.com/"), ("Instagram", "https://www.instagram.com/"), ("TikTok", "https://www.tiktok.com/"),
                    ("Bluesky API", "https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=bsky.app"), ("speech models", "https://huggingface.co/"),
                    ("listening models", "https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/nemo_en_titanet_small.onnx")):
        try:
            http_get(u, 2000, 8)
            reach[name] = "yes"
        except Exception as e:
            reach[name] = "no (" + clean(getattr(e, "reason", e), 40) + ")"
    add("ok" if all(v == "yes" for v in reach.values()) else "warn", "network", ", ".join(f"{k}: {v}" for k, v in reach.items()))
    for state, name, note in rows:
        print(f"{state:5} {name}{': ' + note if note else ''}")
    print("Note: a cloud server can reach a site and still be refused the video (YouTube, sometimes Instagram). Then use the browser route or the user's own computer.")
    return rows


def main(a):
    if len(a) < 2 or a[1] in ("-h", "--help"):
        sys.exit(__doc__)
    opt = lambda name, default: a[a.index(name) + 1] if name in a and a.index(name) + 1 < len(a) else default
    if a[1] == "doctor":
        doctor()
    elif a[1] == "export":
        print("wrote:", export(a[2], opt("--format", "md"), {"translation": opt("--translation", None), "only": "--only" in a}))
    elif a[1] == "identify":
        print(json.dumps(identify(a[2]), ensure_ascii=False, indent=1))
    elif a[1] == "fetch":
        r = fetch(a[2], a[3])
        m = r["meta"]
        print(json.dumps({"ok": r["ok"], "platform": r["platform"], "kind": r["kind"], "route": r["route"],
                          "media": [f"{x['type']}: {Path(x['path']).name}" for x in r["media"]],
                          "title": clean(m.get("title"), 120), "by": m.get("uploader") or m.get("channel"),
                          "caption_chars": len(m.get("description") or ""), "comments": len(m.get("top_comments") or []),
                          "disclosure_labels": m.get("disclosure_labels"), "errors": r["errors"], "note": r.get("note"), "next": r.get("next")}, ensure_ascii=False, indent=1))
    elif a[1] == "add":
        r = add(a[2], a[3:])
        print(f"added: {len([m for m in r['media'] if m.get('added')])} file(s): " +
              ", ".join(f"{m.get('name') or Path(m['path']).name} ({m.get('label') or m['type']})" for m in r["media"] if m.get("added")) + f"; errors: {r['errors']}")
    elif a[1] == "study":
        fr = opt("--frames", None)
        study(a[2], int(fr) if fr else None, opt("--stt", "auto"), opt("--lang", None), opt("--detail", "standard"), float(opt("--stt-minutes", 30)),
              {"password": opt("--password", None), "ocr_lang": opt("--ocr-lang", None), "speakers": opt("--speakers", "auto"),
               "sounds": opt("--sounds", "on"), "audio_track": opt("--audio-track", None), "engine": opt("--engine", "auto"),
               "ocr": opt("--ocr", "on"), "hints": opt("--hints", "on"), "separate": opt("--separate", "auto"),
               "cloud": "off" if "--private" in a else opt("--cloud", None), "vision": opt("--vision", "auto"), "shots": opt("--shots", "auto")})
    elif a[1] == "find":
        words, skip = [], False
        for x in a[3:]:
            if skip:
                skip = False
                continue
            if x == "--top":
                skip = True
                continue
            if not x.startswith("--"):
                words.append(x)
        hits = vision_mod().find_moment(a[2], " ".join(words), int(opt("--top", 5)))
        if "--json" in a:
            print(json.dumps(hits, ensure_ascii=False))
            return
        for h in hits:
            print(f"{h['video']} {h['time']}  ({h['score']}) {h['why']}")
        if not hits:
            print("nothing found: study the folder first (the picture search needs the picture models), or try other words")
    elif a[1] == "translate":
        here = str(Path(__file__).resolve().parent)
        if here not in sys.path:
            sys.path.insert(0, here)
        import lens_translate as T
        try:
            dest, out = T.translate_study(a[2], opt("--to", "en"), int(opt("--max", 400)))
        except Exception as e:
            sys.exit(f"translation not done ({clean(e, 160)}): translate in the chat instead")
        print(f"wrote {dest}: {len(out['lines'])} spoken and {len(out['screen'])} on-screen line(s) translated, "
              f"{out['already_in_target']} already in that language, {len(out['left_for_claude'])} left for Claude "
              f"({', '.join(sorted({x['language'] for x in out['left_for_claude']})) or 'none'}), {len(out['could_not_check'])} to check, {out['seconds']} s")
    elif a[1] == "bench":
        bench(a[2], opt("--lang", None), float(opt("--seconds", 60)))
    elif a[1] == "eval":
        evaluate(a[2], opt("--engine", "auto"), opt("--lang", None), opt("--stt", "auto"))
    elif a[1] == "pdf":
        d = Path(a[2])
        out = Path(opt("--out", d / "report.pdf"))
        hp = d / "report.html"
        hp.write_text(build_html(d), encoding="utf-8")
        eng = to_pdf(hp, out)
        print(f"PDF: {out} ({out.stat().st_size // 1024} KB, {eng})" if eng else f"HTML only: {hp}")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv)
