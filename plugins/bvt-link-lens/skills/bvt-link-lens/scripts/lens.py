#!/usr/bin/env python3
"""BVT Link Lens engine 1.0.0: study one social media post, image or video and build a PDF report.

  lens.py identify <url>                 which platform and what kind of link this is
  lens.py fetch <url> <dir>              get the post's public details and media into <dir>
  lens.py add <dir> <file> [...]         use local files instead (attachments, screenshots, a screen recording)
  lens.py study <dir> [--frames N] [--stt small|base|off]
                                          key frames, contact sheets, audio facts, transcript
  lens.py pdf <dir> [--out report.pdf]   build the PDF from <dir>/report.json

Python 3.9+, ffmpeg and Pillow. yt-dlp, gallery-dl and faster-whisper are used when present.
"""
import base64, html, io, json, math, os, re, shutil, subprocess, sys, urllib.parse, urllib.request
from pathlib import Path

UA = "Mozilla/5.0 (compatible; LinkLens/1.0)"
VIDEO_EXT = {".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi", ".3gp", ".ts", ".flv"}
IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".avif", ".bmp"}
AUDIO_EXT = {".mp3", ".m4a", ".aac", ".ogg", ".opus", ".wav", ".flac"}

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
]
NOTES = {
    ("WhatsApp", "chat"): "This is a chat or group-invite link, not a post. Private WhatsApp chats, groups and Status have no public link: ask the user to attach the photo, video or exported chat.",
    ("WhatsApp", "profile"): "This is a whole WhatsApp Channel. Ask which update to study (open the update, tap Share, Copy link).",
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
    out["note"] = NOTES.get((out["platform"], out["kind"]), NOTES.get(out["kind"], ""))
    return out


def clean(s, n=None):
    s = re.sub(r"\s+\n", "\n", str(s or "")).strip()
    return s if n is None or len(s) <= n else s[:n].rstrip() + "…"


def meta_from_info(i):
    keys = ["id", "title", "description", "uploader", "uploader_id", "channel", "channel_follower_count", "upload_date",
            "timestamp", "duration", "view_count", "like_count", "comment_count", "repost_count", "tags", "categories",
            "track", "artist", "album", "language", "webpage_url", "width", "height", "location", "live_status", "age_limit"]
    m = {k: i.get(k) for k in keys if i.get(k) not in (None, "", [])}
    if m.get("description"):
        m["hashtags"] = sorted(set(re.findall(r"#[\w\u0900-\u097F]+", m["description"])))
        m["mentions"] = sorted(set(re.findall(r"(?<!\w)@[\w.]+", m["description"])))
    com = i.get("comments") or []
    if com:
        com = sorted(com, key=lambda c: -(c.get("like_count") or 0))[:20]
        m["top_comments"] = [{"text": clean(c.get("text"), 400), "likes": c.get("like_count")} for c in com]
    return m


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
    yd = [sys.executable, "-m", "yt_dlp", "--no-playlist", "--playlist-end", "10", "--no-warnings", "--no-progress",
          "--socket-timeout", "30", "--retries", "2"]
    if shutil.which("node") and "--js-runtimes" in run(yd[:3] + ["--help"], 60)[1]:
        yd += ["--js-runtimes", "node"]
    xa = ["--extractor-args", "youtube:max_comments=20,all,0,0;comment_sort=top"]
    code, out, err = run(yd + xa + ["--write-comments", "-J", idn["url"]], 240)
    info = None
    if code == 0 and out.strip():
        try:
            info = json.loads(out)
        except Exception:
            info = None
    if info:
        entries = [e for e in (info.get("entries") or []) if e] or [info]
        res["meta"] = meta_from_info(entries[0] if entries[0].get("title") else info)
        if len(entries) > 1:
            res["meta"]["items_in_post"] = len(entries)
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
        res["route"] = "yt-dlp"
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
                res["route"], res["meta"] = "page", og["meta"]
            else:
                res["errors"].append(e)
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
    for j in (d / "media").glob("*.json"):
        j.unlink()
    res["ok"] = bool(res["meta"]) or bool(res["media"])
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
        ext = dst.suffix.lower()
        res["media"].append({"path": str(dst), "type": "video" if ext in VIDEO_EXT else "audio" if ext in AUDIO_EXT else "image", "added": True})
    res["ok"] = True
    if res["route"] == "none":
        res["route"] = "attached"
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


def key_frames(video, outdir, pr, cap):
    from PIL import Image, ImageChops, ImageStat
    dur = pr.get("duration") or 0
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
            im = Image.open(outdir / f["file"]).convert("RGB").resize((tw, th))
            x, y = (k % cols) * tw, (k // cols) * (th + 26)
            sheet.paste(im, (x, y + 26))
            dr.text((x + 6, y + 7), f"{f['file']}  {f.get('time', '')}", fill=(245, 193, 92))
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


def transcribe(video, work, pr, model):
    wav = work / "audio.wav"
    limit = 1800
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
        wm = WhisperModel(model, device="cpu", compute_type="int8")
        import wave, numpy as np
        with wave.open(str(wav)) as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        segs, info = wm.transcribe(pcm, vad_filter=True, beam_size=5)
        lines = [{"t": int(s.start), "time": ts(s.start), "text": s.text.strip()} for s in segs if s.text.strip()]
        note = f"speech-to-text ({model}), language {info.language} ({info.language_probability:.0%})" if lines else "no speech found: music or sounds only"
        if (pr.get("duration") or 0) > limit:
            note += f", first {limit // 60} minutes only"
        return {"language": info.language, "lines": lines, "source": "speech-to-text"}, note
    except Exception as e:
        return None, f"speech-to-text failed: {clean(e, 200)}"
    finally:
        wav.unlink(missing_ok=True)


def loudness(video):
    code, out, err = run(["ffmpeg", "-v", "info", "-i", str(video), "-t", "600", "-vn", "-af", "volumedetect", "-f", "null", "-"], 300)
    m, x = re.search(r"mean_volume:\s*(-?[\d.]+)", err), re.search(r"max_volume:\s*(-?[\d.]+)", err)
    return {"mean_db": float(m.group(1)), "max_db": float(x.group(1)), "silent": float(x.group(1)) < -50} if m and x else {}


def study(d, cap=24, stt="small"):
    from PIL import Image
    d = Path(d)
    fx = json.loads((d / "fetch.json").read_text())
    fdir = d / "frames"; fdir.mkdir(exist_ok=True)
    st = {"videos": [], "images": [], "notes": []}
    vids = [m for m in fx["media"] if m["type"] == "video"]
    for n, m in enumerate(vids, 1):
        pr = probe(m["path"])
        pre = f"v{n}_" if len(vids) > 1 else ""
        sub = fdir / f"v{n}" if len(vids) > 1 else fdir
        sub.mkdir(exist_ok=True)
        got = key_frames(Path(m["path"]), sub, pr, cap if (pr.get("duration") or 0) < 1200 else max(cap, 36))
        frames, pace = got if got else ([], {})
        v = {"file": m["path"], **pr, "frames_dir": str(sub), "frames": frames, "pace": pace, "sheets": sheets(frames, sub, pre)}
        if pr.get("has_audio"):
            v["audio"] = loudness(m["path"])
            if n == 1 and fx.get("subs") and Path(fx["subs"]).exists():
                v["transcript"] = {"lines": vtt_lines(fx["subs"]), "source": "platform captions"}
            elif stt != "off" and not v["audio"].get("silent"):
                tr, note = transcribe(Path(m["path"]), d, pr, stt)
                st["notes"].append(f"video {n}: {note}")
                if tr:
                    v["transcript"] = tr
        else:
            st["notes"].append(f"video {n}: no sound track")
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
        st["images"].append({"file": name, "kind": m["type"], "width": w, "height": h, "from": Path(m["path"]).name})
    for m in fx["media"]:
        if m["type"] == "audio":
            pr = probe(m["path"])
            a = {"file": m["path"], **pr}
            if stt != "off":
                tr, note = transcribe(Path(m["path"]), d, pr, stt)
                st["notes"].append(f"audio: {note}")
                if tr:
                    a["transcript"] = tr
            st.setdefault("audios", []).append(a)
    save(d, "study.json", st)
    print(f"platform: {fx['platform']} · route: {fx['route']} · media: {len(vids)} video, {len(st['images'])} image")
    for v in st["videos"]:
        tr = v.get("transcript")
        print(f"video {v.get('duration')}s {v.get('width')}x{v.get('height')} · {len(v['frames'])} key frames · "
              f"sound: {'none' if not v.get('has_audio') else 'silent' if v.get('audio', {}).get('silent') else 'yes'} · "
              f"words: {('%d lines (%s)' % (len(tr['lines']), tr['source'])) if tr else 'none'}")
        print("  look at:", ", ".join(str(Path(v["frames_dir"]) / s) for s in v["sheets"]))
    if st["images"]:
        print("  images:", ", ".join(str(fdir / i["file"]) for i in st["images"]))
    for x in st["notes"] + fx.get("errors", []):
        print("  note:", x)
    print("details: fetch.json (caption, counts, comments) and study.json (frame times, transcript)")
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


def build_html(d):
    d = Path(d)
    r = json.loads((d / "report.json").read_text(encoding="utf-8"))
    e = lambda x: html.escape(str(x if x is not None else ""))
    src = r.get("source") or {}
    allow = set(r.get("show_frames") or [])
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
    H.append(f"<div class='cover'><div class='k'>{e(src.get('platform') or 'Post')} · {e(src.get('kind') or 'study')} · Link Lens report</div><h1>{e(r.get('title'))}</h1>")
    if src.get("url"):
        H.append(f"<a href='{e(src['url'])}'>{e(src['url'])}</a>")
    H.append("</div>")
    facts = "".join(f"<tr><td>{e(k)}</td><td>{e(v)}</td></tr>" for k, v in (r.get("facts") or {}).items() if v not in (None, ""))
    cov = img(r.get("cover_frame"), 520)
    if facts or cov:
        H.append("<div class='top'>" + (f"<div class='pic{tall(r.get('cover_frame'))}'><img src='{cov}'></div>" if cov else "") + f"<div class='facts'><table class='facts'>{facts}</table></div></div>")
    if r.get("summary"):
        H.append(f"<div class='sum'><b>In short.</b> {e(r['summary'])}</div>")
    def section(s):
        out = [f"<h2>{e(s.get('heading'))}</h2>"]
        if s.get("text"):
            out += [f"<p>{e(p)}</p>" for p in str(s["text"]).split("\n\n")]
        if s.get("bullets"):
            out.append("<ul>" + "".join(f"<li>{e(b)}</li>" for b in s["bullets"]) + "</ul>")
        if s.get("tags"):
            out.append("<div class='tags'>" + "".join(f"<span>{e(t)}</span>" for t in s["tags"]) + "</div>")
        t = s.get("table")
        if t:
            out.append("<table class='tbl'><tr>" + "".join(f"<th>{e(c)}</th>" for c in t.get("cols", [])) + "</tr>" +
                       "".join("<tr>" + "".join(f"<td>{e(c)}</td>" for c in row) + "</tr>" for row in t.get("rows", [])) + "</table>")
        return "".join(out)
    secs = r.get("sections") or []
    tl = r.get("timeline") or []
    after = r.get("timeline_after", 1)
    for k, s in enumerate(secs[:after]):
        H.append(section(s))
    if tl:
        H.append(f"<h2>{e(r.get('timeline_heading') or 'Scene by scene')}</h2>")
        for row in tl:
            u = img(row.get("frame"), 360)
            left = f"<div class='l{tall(row.get('frame'))}'><img src='{u}'></div>" if u else "<div class='l np'></div>"
            body = "".join(f"<div><span class='lab'>{e(lab)}:</span> {e(row[key])}</div>" for key, lab in
                           (("seen", "You see"), ("heard", "You hear"), ("text", "Text on screen"), ("note", "Note")) if row.get(key))
            H.append(f"<div class='row'>{left}<div class='r'><div class='t'>{e(row.get('time'))}</div>{body}</div></div>")
    for s in secs[after:]:
        H.append(section(s))
    gal = [g for g in (r.get("gallery") or []) if img(g.get("frame") if isinstance(g, dict) else g, 10)]
    if gal:
        H.append(f"<h2>{e(r.get('gallery_heading') or 'Pictures from the post')}</h2><div class='grid'>")
        per = 4 if len(gal) > 3 else max(len(gal), 2)
        for g in gal:
            g = g if isinstance(g, dict) else {"frame": g}
            H.append(f"<figure style='width:calc({100 / per:.2f}% - 6px)'><img src='{img(g['frame'], 420)}'><figcaption>{e(g.get('caption') or '')}</figcaption></figure>")
        H.append("</div>")
    if r.get("limits"):
        H.append("<h2>How this was read, and its limits</h2><ul>" + "".join(f"<li>{e(x)}</li>" for x in r["limits"]) + "</ul>")
    H.append(f"<div class='foot'>{e(r.get('footer') or 'Study report made with BVT Link Lens. It describes the post; it is not a copy of it. Pictures are small reference thumbnails. Counts are as shown on the day of the study.')}"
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
                    pg = b.new_page(); pg.goto(Path(html_path).resolve().as_uri()); pg.pdf(path=str(pdf_path), format="A4", print_background=True, prefer_css_page_size=True)
                    b.close()
                    return "chromium"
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


def main(a):
    if len(a) < 2 or a[1] in ("-h", "--help"):
        sys.exit(__doc__)
    opt = lambda name, default: a[a.index(name) + 1] if name in a and a.index(name) + 1 < len(a) else default
    if a[1] == "identify":
        print(json.dumps(identify(a[2]), ensure_ascii=False, indent=1))
    elif a[1] == "fetch":
        r = fetch(a[2], a[3])
        m = r["meta"]
        print(json.dumps({"ok": r["ok"], "platform": r["platform"], "kind": r["kind"], "route": r["route"],
                          "media": [f"{x['type']}: {Path(x['path']).name}" for x in r["media"]],
                          "title": clean(m.get("title"), 120), "by": m.get("uploader") or m.get("channel"),
                          "caption_chars": len(m.get("description") or ""), "errors": r["errors"], "note": r.get("note")}, ensure_ascii=False, indent=1))
    elif a[1] == "add":
        r = add(a[2], a[3:])
        print(f"added: {len([m for m in r['media'] if m.get('added')])} file(s); errors: {r['errors']}")
    elif a[1] == "study":
        study(a[2], int(opt("--frames", 24)), opt("--stt", "small"))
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
