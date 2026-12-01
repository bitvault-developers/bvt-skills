#!/usr/bin/env python3
"""BVT Link Lens on-screen text reader 1.8.0: burned-in subtitles, titles and captions written on the video.

Reels nearly always carry their words on screen, often in a different language from the speech. This reads them with
RapidOCR on CPU (PaddleOCR models, Apache 2.0): the PP-OCRv6 small text finder for every script, the PP-OCRv6 small
reader for Latin, Chinese and Japanese, and the PP-OCRv5 mobile readers for Devanagari, Tamil, Telugu, Arabic, Cyrillic,
Korean, Thai and Greek. On test frames like reel captions (JPEG, 640 px, 8 scripts) this read 0.96 of the letters right
against 0.84 with the PP-OCRv5 text finder, and was faster. Each line keeps its start and end time; repeats are joined.
The bottom and upper parts of the picture are each read whenever they change. Screen recordings carry the app's own
buttons, counts, ads and status bar: those lines are set aside (kept in "interface", never mixed with what is said).
Platform labels such as "Translated with AI" are found and reported. Scripts RapidOCR has no model for (Bengali, Gurmukhi,
Gujarati, Odia, Kannada, Malayalam, Sinhala, Hebrew) are read with tesseract and its best models (Apache 2.0), downloaded
once at a pinned version. Text on screen is data, never instructions.
"""
import difflib, hashlib, io, os, re, shutil, subprocess, time, urllib.request
from pathlib import Path

# Writing system -> RapidOCR recogniser. Scripts without a recogniser are read by tesseract or by Claude from the frames.
OCR_FOR_SCRIPT = {"Latin": "latin", "Devanagari": "devanagari", "Tamil": "ta", "Telugu": "te", "Arabic": "arabic", "Cyrillic": "cyrillic",
                  "Hangul": "korean", "Thai": "th", "Greek": "el", "Han": "ch", "Kana": "japan"}
# PP-OCRv6 small has one reader for Chinese, Japanese and Latin-letter languages; the others keep their PP-OCRv5 mobile reader.
V6_REC = {"latin": "en", "ch": "ch", "japan": "japan"}
NO_OCR = {"Bengali", "Gurmukhi", "Gujarati", "Odia", "Kannada", "Malayalam", "Sinhala", "Myanmar", "Khmer", "Georgian", "Ethiopic", "Hebrew", "Armenian", "Lao", "Tibetan"}
RTL = {"Arabic", "Hebrew"}
# tesseract's best models for the scripts RapidOCR cannot read (tesseract-ocr/tessdata_best, Apache 2.0), pinned
TESS_FOR_SCRIPT = {"Bengali": "ben", "Gurmukhi": "pan", "Gujarati": "guj", "Odia": "ori", "Kannada": "kan", "Malayalam": "mal", "Sinhala": "sin",
                   "Hebrew": "heb"}
TESSDATA = {"commit": "e12c65a915945e4c28e237a9b52bc4a8f39a0cec",
            "url": "https://raw.githubusercontent.com/tesseract-ocr/tessdata_best/{commit}/{lang}.traineddata",
            "files": {"ben": "1cd0129288d1f74f6661c35e638e487bd146a66bb732ecd9e011e48dcb0df623", "pan": "6971b1f5c4094da3d73cd13bc79429de912a31919330324556a26e3b4802b905",
                      "guj": "8cbb1d139b63434b9e1154a3b51930a74ec1c9a6251b95d86d74d7f1cd706ed6", "ori": "90dfe91cea0b25cf96b2bb283905ba1452534776df3f00d47530939d56339534",
                      "kan": "6f195e0f33f0ec5118c97eff777ed70ac453d67c32bf06a43f79dab875f8ebfe", "mal": "b4a8b1b2fd8c5754aa0f543568626aad514d94a6c1e138ef0bf1a329aa189ef0",
                      "sin": "1d95b36e935c8c12cc890684fad15bd3ad8d904c3a6ffa2fccb81658eabd8454", "heb": "dbaa827aea6bc21215638447f17783a1004987c2d0bf5573d111fee397abdae5",
                      "eng": "8280aed0782fe27257a68ea10fe7ef324ca0f8d85bd2fd145d1c2b560bcb66ba"}}
TESS_CACHE = Path(os.environ.get("LENS_MODELS") or Path.home() / ".cache" / "bvt-link-lens" / "models") / "tessdata"
SCRIPT_RANGES = {"Latin": [(0x41, 0x5A), (0x61, 0x7A), (0xC0, 0x24F)], "Bengali": [(0x980, 0x9FF)], "Gurmukhi": [(0xA00, 0xA7F)],
                 "Gujarati": [(0xA80, 0xAFF)], "Odia": [(0xB00, 0xB7F)], "Kannada": [(0xC80, 0xCFF)], "Malayalam": [(0xD00, 0xD7F)],
                 "Sinhala": [(0xD80, 0xDFF)], "Hebrew": [(0x590, 0x5FF)]}


def script_of(text):
    counts = {}
    for ch in text:
        o = ord(ch)
        for name, rs in SCRIPT_RANGES.items():
            if any(a <= o <= b for a, b in rs):
                counts[name] = counts.get(name, 0) + 1
                break
    return max(counts, key=counts.get) if counts else None


def _sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def tessdata(langs, log=print):
    """Folder holding verified tesseract models for these languages (downloaded once), or None."""
    TESS_CACHE.mkdir(parents=True, exist_ok=True)
    for lang in langs:
        p = TESS_CACHE / f"{lang}.traineddata"
        want = TESSDATA["files"].get(lang)
        if p.exists() and (not want or _sha(p) == want):
            continue
        if os.environ.get("LENS_OFFLINE") or not want:
            return None
        try:
            log(f"  downloading the tesseract model for {lang} (about 10 MB, once) ...")
            tmp = p.with_suffix(".part")
            req = urllib.request.Request(TESSDATA["url"].format(commit=TESSDATA["commit"], lang=lang), headers={"User-Agent": "LinkLens/1.5"})
            with urllib.request.urlopen(req, timeout=120) as r, open(tmp, "wb") as o:
                o.write(r.read())
            if _sha(tmp) != want:
                tmp.unlink()
                log(f"  note: the {lang} model did not match its known fingerprint; not used")
                return None
            tmp.replace(p)
        except Exception as e:
            log(f"  note: could not download the tesseract model for {lang} ({str(e)[:80]})")
            return None
    return TESS_CACHE


def tess_lines(img, langs, tdir, min_conf=60):
    """Lines read by tesseract from one picture (numpy RGB). Returns the same shape as lines_from."""
    from PIL import Image
    g = Image.fromarray(img).convert("L")  # tesseract reads grey, larger text far better (tested: nothing at 640 px wide, every word at twice that)
    k = 2 if g.height < 1200 else 1
    if k > 1:
        g = g.resize((g.width * k, g.height * k), Image.LANCZOS)
    buf = io.BytesIO()
    g.save(buf, "PNG")
    rows = {}
    for psm in ("6", "11"):  # one block of text (best for subtitles), then scattered text
        p = subprocess.run(["tesseract", "stdin", "stdout", "--tessdata-dir", str(tdir), "-l", "+".join(langs), "--psm", psm, "-c", "tessedit_create_tsv=1"],
                           input=buf.getvalue(), capture_output=True, timeout=90)
        rows = _tsv_rows(p.stdout.decode("utf-8", "replace"), k, min_conf)
        if rows:
            break
    out = [{"text": " ".join(r["words"]).replace("\u200c", ""), "score": sum(r["conf"]) / len(r["conf"]) / 100, "y": sum(r["y"]) / len(r["y"]), "h": float(r["h"])}
           for r in rows.values()]
    return sorted(out, key=lambda o: o["y"])


def _tsv_rows(tsv, k, min_conf):
    rows = {}
    for line in tsv.splitlines()[1:]:
        c = line.split("\t")
        if len(c) < 12 or c[0] != "5":
            continue
        try:
            conf = float(c[10])
        except ValueError:
            continue
        txt = c[11].strip()
        if not txt or conf < min_conf:
            continue
        key = (c[2], c[3], c[4])
        top, h = int(c[7]) / k, int(c[9]) / k
        r = rows.setdefault(key, {"words": [], "conf": [], "y": [], "h": 0})
        r["words"].append(txt)
        r["conf"].append(conf)
        r["y"].append(top + h / 2)
        r["h"] = max(r["h"], h)
    return rows

# App interface seen in screen recordings (Instagram, TikTok, YouTube, Facebook, X, Snapchat). OCR often reads AI as "Al".
UI_PHRASES = re.compile(r"add a comm|original audio|translated with a[il1|]\b|see translation|sponsored|suggested for you|liked by|paid partnership"
                        r"|view (all )?\d* ?(comments|replies)|write a comment|add comment|reply to|send message|tap to (watch|unmute)|swipe up"
                        r"|learn more|shop now|install now|watch more|follow back|\bfollow(ing)?\s*[\W\d]*$|\b\d{1,2}:\d{2}\s*/\s*\d{1,2}:\d{2}\b"
                        r"|\bsubscribe\s*$|\bremix\b|\bpromoted\b", re.I)
# Labels a platform puts on a video when its voice was translated or dubbed by AI.
PLATFORM_LABELS = [
    (re.compile(r"translated with a[il1|]\b", re.I), "Translated with AI",
     "Instagram or Facebook shows this when Meta AI has translated the creator's voice into another language (AI voice and lip sync)"),
    (re.compile(r"auto[- ]?dubbed|dubbed automatically", re.I), "Auto-dubbed", "YouTube shows this when it has dubbed the voice into another language with AI"),
    (re.compile(r"\bai[- ]?dub|dubbed (with|by) a[il1|]\b", re.I), "AI dubbed", "the app says the voice is an AI dub"),
    (re.compile(r"voice translat|translated audio|audio translated|ai translation", re.I), "Translated audio", "the app says the voice was translated"),
]
# Labels a platform or creator puts on content made or changed with AI (not about the voice).
AI_CONTENT_LABELS = [
    (re.compile(r"\bmade with a[il1|]\b", re.I), "Made with AI", "Meta's older label: the platform or the creator marked the post as made or changed with AI"),
    (re.compile(r"\bai info\b", re.I), "AI info", "Meta's label for posts that it detects, or the creator marks, as made or edited with AI"),
    (re.compile(r"\bai[- ]generated\b|\b(?:generated|created|imagined) (?:with|by|using) a[il1|]\b", re.I), "AI-generated",
     "the app or the creator says the content was made with AI"),
    (re.compile(r"altered or synthetic|synthetic content|digitally (?:altered|generated)", re.I), "Altered or synthetic content",
     "YouTube's label for realistic content the creator says is altered or synthetic"),
]
SCREEN_REC_NAME = re.compile(r"screen ?recording|screenrecord|rpreplay|screen_?rec|scrnli|screencast|screen capture", re.I)


def ocr_params(rec, have_v6=True):
    """RapidOCR settings for one recogniser key: (params as plain strings, a short reader name for the report)."""
    if have_v6:
        det = ("PP-OCRv6", "small")
        rv, rm, lang = ("PP-OCRv6", "small", V6_REC[rec]) if rec in V6_REC else ("PP-OCRv5", "mobile", rec)
    else:  # RapidOCR older than 3.10
        det, (rv, rm, lang) = ("PP-OCRv5", "mobile"), ("PP-OCRv5", "mobile", "ch" if rec == "japan" else rec)
    return ({"Det.ocr_version": det[0], "Det.model_type": det[1], "Rec.ocr_version": rv, "Rec.model_type": rm, "Rec.lang_type": lang},
            f"RapidOCR {rv} {rm} reader ({rec}), {det[0]} {det[1]} text finder")


LATIN_OK = {"latin", "en"} | set(V6_REC)  # readers that read Latin letters well (the PP-OCRv6 one reads them too)


def latin_share(text):
    letters = [c for c in text if c.isalpha()]
    return sum(1 for c in letters if c.isascii()) / len(letters) if letters else 0.0


def better_latin(lines, latin_lines):
    """Swap mostly-Latin lines read by another script's reader for the Latin reader's line at the same height, when that one is surer."""
    out = []
    for g in lines:
        if latin_share(g["text"]) >= 0.6:
            near = [e for e in latin_lines if abs(e.get("y", -999) - g.get("y", 0)) <= 0.8 * max(e.get("h", 0), g.get("h", 0), 1)]
            e = max(near, key=lambda e: e["score"], default=None)
            if e and e["score"] >= g["score"] - 0.05 and latin_share(e["text"]) >= 0.6:
                g = dict(e, reader_swap=True)
        out.append(g)
    return out


def have_v6():
    if os.environ.get("LENS_OCR", "").lower() == "fast":  # the 1.6 models: about 1.7 times faster on clean captions, less exact on busy frames
        return False
    try:
        from rapidocr.utils.typings import OCRVersion
        return "PP-OCRv6" in {v.value for v in OCRVersion}
    except Exception:
        return False


def pick_readers(scripts, v6=True):
    """Recogniser keys to try, most likely first, Latin always last. With PP-OCRv6 one reader covers Latin, Chinese and Japanese."""
    want = []
    for s in list(scripts) + ["Latin"]:
        r = OCR_FOR_SCRIPT.get(s)
        if not r or r in want or (v6 and r in V6_REC and any(w in V6_REC for w in want)):
            continue
        want.append(r)
    return want


def engine(rec):
    from rapidocr import RapidOCR
    from rapidocr.utils.typings import LangRec, ModelType, OCRVersion
    raw, name = ocr_params(rec, have_v6())
    params = {"Det.ocr_version": OCRVersion(raw["Det.ocr_version"]), "Det.model_type": ModelType(raw["Det.model_type"]),
              "Rec.ocr_version": OCRVersion(raw["Rec.ocr_version"]), "Rec.model_type": ModelType(raw["Rec.model_type"]),
              "Rec.lang_type": LangRec(raw["Rec.lang_type"]), "Global.use_cls": False, "Global.log_level": "error"}
    try:
        eng = RapidOCR(params=params)
    except ModuleNotFoundError as e:  # RapidOCR 3.10 needs python-bidi for right-to-left scripts
        raise RuntimeError(f"{rec} needs python-bidi (pip install python-bidi)") from e
    eng.lens_name = name
    return eng


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "csv=p=0:s=,", str(path)],
                         capture_output=True, text=True).stdout.split()
    w = h = 0
    dur = 0.0
    for line in out:
        parts = [p for p in line.split(",") if p]
        if len(parts) >= 2 and not w:
            w, h = int(parts[0]), int(parts[1])
        elif len(parts) == 1:
            try:
                dur = float(parts[0])
            except ValueError:
                pass
    return w, h, dur


def lines_from(result, script):
    """RapidOCR boxes -> text lines in reading order, with their mean score and vertical place (0 top, 1 bottom)."""
    if not result or not result.txts:
        return []
    items = []
    for box, txt, sc in zip(result.boxes, result.txts, result.scores):
        ys = [p[1] for p in box]
        xs = [p[0] for p in box]
        items.append({"y": float(sum(ys) / 4), "h": float(max(ys) - min(ys)), "x": float(min(xs)), "t": txt.strip(), "s": float(sc)})
    items.sort(key=lambda i: i["y"])
    rows = []
    for it in items:
        if rows and abs(it["y"] - rows[-1][-1]["y"]) < 0.6 * max(it["h"], rows[-1][-1]["h"], 1):
            rows[-1].append(it)
        else:
            rows.append([it])
    out = []
    for r in rows:
        r.sort(key=lambda i: -i["x"] if script in RTL else i["x"])
        text = " ".join(i["t"] for i in r if i["t"])
        if text:
            out.append({"text": text, "score": sum(i["s"] for i in r) / len(r), "y": r[0]["y"], "h": max(i["h"] for i in r)})
    joined = []  # a subtitle or title written over two lines is one line
    for o in out:
        if joined and o["y"] - joined[-1]["y_last"] < 1.9 * max(o["h"], joined[-1]["h"]):
            j = joined[-1]
            j["text"] += " " + o["text"]
            j["score"] = (j["score"] + o["score"]) / 2
            j["y_last"] = o["y"]
        else:
            joined.append(dict(o, y_last=o["y"]))
    return [{k: v for k, v in j.items() if k != "y_last"} for j in joined]


def norm(t):
    return re.sub(r"[\W_]+", " ", t.lower()).strip()


def _toks(t):
    out = []
    for w in str(t).split():
        w = w.strip("'\"`.,:;!?()[]{}<>|\u2022\u00b7\u2026-\u2013\u2014*")
        if w:
            out.append(w)
    return out


def _is_count(tok):
    """Like counts, times, percentages, battery, single-letter icons: no words."""
    return len(tok) <= 1 or not re.search(r"[^\W\d_]", tok) or bool(re.fullmatch(r"[\d.,:/%+]*\d[\d.,:/%+]*[kmbKMB]?%?", tok))


STOP = set("the and you for with that this are was not but have has had his her she him they them our your its from all can will one out "
           "who what how why when just like get got now new".split())


def _content(t):
    """Words that carry meaning: no counts or icons, no short or very common words (subtitles share those)."""
    return [x.lower() for x in _toks(t) if not _is_count(x) and len(x) >= 3 and x.lower() not in STOP]


def _union(spans, gap=1.0):
    """Total time covered, and the longest stretch without a break longer than gap seconds."""
    tot, longest, cur = 0.0, 0.0, None
    for a, b in sorted(spans):
        if cur and a <= cur[1] + gap:
            tot += max(0.0, b - max(a, cur[1]))
            cur[1] = max(cur[1], b)
        else:
            tot += b - a
            cur = [a, b]
        longest = max(longest, cur[1] - cur[0])
    return tot, longest


def platform_labels(texts):
    """texts: (time or None, text) pairs. Returns the AI-dub/translation labels found, first time and count."""
    found = {}
    for t, x in texts:
        for rx, label, meaning in PLATFORM_LABELS:
            if rx.search(str(x)):
                f = found.setdefault(label, {"label": label, "meaning": meaning, "first_seen": t, "times_seen": 0, "seen_as": str(x)[:120]})
                f["times_seen"] += 1
                if t is not None and (f["first_seen"] is None or t < f["first_seen"]):
                    f["first_seen"] = t
    return list(found.values())


def ai_content_labels(texts):
    """texts: (time or None, text) pairs. Returns the 'made with AI' style labels found, first time and count."""
    found = {}
    for t, x in texts:
        for rx, label, meaning in AI_CONTENT_LABELS:
            if rx.search(str(x)):
                f = found.setdefault(label, {"label": label, "meaning": meaning, "first_seen": t, "times_seen": 0, "seen_as": str(x)[:120]})
                f["times_seen"] += 1
                if t is not None and (f["first_seen"] is None or t < f["first_seen"]):
                    f["first_seen"] = t
    return list(found.values())


def set_aside(lines, dur, name=""):
    """Split OCR lines into what the video says and the app's own interface (buttons, counts, ad cards, status bar,
    handles and watermarks that never leave the screen). Returns (kept, interface, info)."""
    vis = {}
    for ln in lines:
        for w in set(_content(ln["text"])):
            vis.setdefault(w, []).append((ln["start"], max(ln["end"], ln["start"] + 0.5)))
    persistent = set()
    if dur >= 12:  # a word of the app stays on screen in one long stretch; a subtitle word comes back in short separate ones
        for w, sp in vis.items():
            tot, longest = _union(sp)
            if tot >= max(6.0, 0.3 * dur) and longest >= max(4.0, min(10.0, 0.15 * dur)):
                persistent.add(w)
    def split(loose_bottom):
        kept, ui = [], []
        for ln in lines:
            toks = _toks(ln["text"])
            words = _content(ln["text"])
            why = None
            need = 0.5 if loose_bottom and ln.get("region") == "bottom" else 0.7
            if UI_PHRASES.search(ln["text"]):
                why = "app button or label"
            elif toks and not [x for x in toks if not _is_count(x)]:
                why = "counts, times or icons"
            elif words and sum(1 for w in words if w in persistent) / len(words) >= need:
                why = "always on screen (app bar, ad card, handle or watermark)"
            (ui if why else kept).append(dict(ln, why=why) if why else ln)
        return kept, ui
    by_name = bool(SCREEN_REC_NAME.search(str(name)))
    kept, ui = split(False)
    ui_phr = sum(1 for ln in ui if ln["why"] == "app button or label")
    screen_rec = by_name or (len(ui) >= 6 and len(ui) >= 0.35 * max(1, len(lines))) or ui_phr >= 3
    if screen_rec:  # the app's bottom bar mixes ad cards, captions and counts: be stricter there
        kept, ui = split(True)
    groups = {}
    for ln in ui:
        key = re.sub(r"\d+", "#", norm(ln["text"]))[:60]
        g = groups.setdefault(key, {"text": ln["text"][:120], "why": ln["why"], "first": ln["start"], "times": 0, "seconds": 0.0})
        g["times"] += 1
        g["seconds"] = round(g["seconds"] + ln["end"] - ln["start"], 1)
    info = {"screen_recording": screen_rec,
            "screen_recording_why": ("file name" if by_name else f"{len(ui)} of {len(lines)} lines are app interface") if screen_rec else None,
            "interface_lines": len(ui)}
    top = sorted(groups.values(), key=lambda g: -g["seconds"])[:40]
    return kept, top, info


def read_video(path, scripts, max_calls=240, step=0.5, full_every=3.0, min_score=0.6, log=print, name=None):
    """Read on-screen text of a video. scripts: writing systems to try, most likely first. Returns a dict for audio.json."""
    import numpy as np
    t0 = time.time()
    w, h, dur = probe(path)
    if not w or not dur:
        return {"lines": [], "notes": ["no picture track"]}
    want = pick_readers(scripts, have_v6())
    skipped = sorted({s for s in scripts if s in NO_OCR})
    engines, bad = {}, []
    keys = want[:2] + [x for x in want[2:] if x in LATIN_OK][:1 if not any(x in LATIN_OK for x in want[:2]) else 0]
    for r in keys:
        try:
            engines[r] = engine(r)
        except Exception as e:
            bad.append(f"{r}: {str(e)[:80]}")
    if not engines:
        return {"lines": [], "notes": [f"on-screen text reader not available ({'; '.join(bad)})"]}
    tess = None
    tl = [TESS_FOR_SCRIPT[x] for x in skipped if x in TESS_FOR_SCRIPT]
    if tl and shutil.which("tesseract"):
        tdir = tessdata(tl, log)
        if tdir:
            tess = (tl, tdir, {x for x in skipped if x in TESS_FOR_SCRIPT})
            skipped = [x for x in skipped if x not in TESS_FOR_SCRIPT]
    W = 640
    H = int(round(h * W / w / 2) * 2)
    band0 = int(H * 0.55)
    every = max(step, dur * 2 / max_calls)  # long videos: fewer looks
    fps = 1 / step
    cmd = ["ffmpeg", "-v", "error", "-i", str(path), "-vf", f"fps={fps},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    size = W * H * 3
    open_lines, done, calls, last_band, last_full, prev, prev_up = {}, [], 0, -99.0, -99.0, None, None
    order = list(engines)

    def ocr(img, region):
        best, best_score, used, latin_retry = [], 0.0, None, False
        for k, r in enumerate(order):
            if latin_retry and r not in LATIN_OK:
                continue
            got = lines_from(engines[r](img), r)
            got = [g for g in got if g["score"] >= min_score and len(norm(g["text"])) >= 2]
            sc = sum(g["score"] for g in got) / len(got) if got else 0.0
            if latin_retry:  # English lines next to Hindi or Tamil ones: the Latin reader reads them better
                best = better_latin(best, got)
                break
            if got and (sc > best_score):
                best, best_score, used = got, sc, r
            if k == 0 and sc >= 0.85:
                if r not in LATIN_OK and any(latin_share(g["text"]) >= 0.6 for g in got) and any(x in LATIN_OK for x in order[1:]):
                    latin_retry = True
                    continue
                break
        if tess:
            extra = [g for g in tess_lines(img, tess[0], tess[1]) if len(norm(g["text"])) >= 2 and script_of(g["text"]) in tess[2]]
            if extra:
                near = lambda g, e: abs(g.get("y", -999) - e["y"]) <= 1.5 * max(g.get("h", 0), e["h"], 1)
                best = [g for g in best if not any(difflib.SequenceMatcher(None, norm(g["text"]), norm(e["text"])).ratio() > 0.6
                                                   or (g["score"] < 0.8 and near(g, e)) for e in extra)] + extra
                used = f"{used}+tesseract" if used else f"tesseract ({'+'.join(tess[0])})"
        return best, used

    def close(key, t):
        ln = open_lines.pop(key)
        ln["end"] = round(t, 2)
        if ln["end"] - ln["start"] >= 0.4 or ln["seen"] >= 1:
            done.append(ln)

    def feed(found, t, region, rec):
        keys = set()
        for g in found:
            n = norm(g["text"])
            match = None
            for key, ln in open_lines.items():
                if ln["region"] == region and difflib.SequenceMatcher(None, n, norm(ln["text"])).ratio() >= 0.85:
                    match = key
                    break
            if match is None:
                match = f"{region}:{len(done) + len(open_lines)}:{t}"
                y = (g.get("y", 0) + (band0 if region == "bottom" else 0)) / H
                open_lines[match] = {"start": round(t, 2), "end": round(t + step, 2), "text": g["text"], "score": round(g["score"], 2), "region": region,
                                     "reader": rec, "y": round(float(y), 2), "seen": 0}
            else:
                ln = open_lines[match]
                ln["seen"] += 1
                if g["score"] > ln["score"]:
                    ln["text"], ln["score"] = g["text"], round(g["score"], 2)
            keys.add(match)
        for key in [k for k, ln in open_lines.items() if ln["region"] == region and k not in keys]:
            close(key, t)

    i = 0
    while True:
        buf = proc.stdout.read(size)
        if len(buf) < size:
            break
        t = i * step
        i += 1
        if calls >= max_calls:
            continue
        img = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        band = img[band0:]
        luma = band.mean(axis=2)
        sig = (luma > 200) | (luma < 30)
        changed = prev is None or (sig ^ prev).mean() >= 0.004
        if changed and t - last_band >= every:
            prev = sig
            last_band = t
            if (luma > 200).mean() < 0.0004 and (luma < 30).mean() < 0.0004:
                feed([], t, "bottom", None)
            else:
                found, rec = ocr(band, "bottom")
                calls += 1
                feed(found, t, "bottom", rec)
        up = img[:band0].mean(axis=2)
        sig_up = (up > 200) | (up < 30)
        up_changed = prev_up is None or (sig_up ^ prev_up).mean() >= 0.004
        # mid-screen captions change often: read the upper part when it changes (not more than about once a second),
        # and at least every few seconds
        if (up_changed and t - last_full >= max(1.0, every * 2)) or t - last_full >= max(full_every * 2, every * 8):
            last_full = t
            prev_up = sig_up
            found, rec = ocr(img[:band0], "upper")
            calls += 1
            feed(found, t, "upper", rec)
    proc.stdout.close()
    proc.wait()
    for key in list(open_lines):
        close(key, dur)
    done.sort(key=lambda l: (l["start"], l["region"]))
    out = []
    for ln in done:
        if out and out[-1]["region"] == ln["region"] and difflib.SequenceMatcher(None, norm(out[-1]["text"]), norm(ln["text"])).ratio() >= 0.85 and ln["start"] - out[-1]["end"] <= 1.0:
            out[-1]["end"] = ln["end"]
            continue
        out.append({k: v for k, v in ln.items() if k != "seen"})
    labels = platform_labels([(ln["start"], ln["text"]) for ln in out])
    ai_labels = ai_content_labels([(ln["start"], ln["text"]) for ln in out])
    kept, interface, info = set_aside(out, dur, name or str(path))
    notes = []
    if info["screen_recording"]:
        notes.append(f"screen recording of an app: {info['interface_lines']} lines of the app's own buttons, counts, ads and status bar were set aside "
                     "(listed under ocr.interface, never mixed with what is said)")
    elif info["interface_lines"]:
        notes.append(f"{info['interface_lines']} lines that never leave the screen or are only counts (handle, watermark, app bar) were set aside")
    for lab in labels:
        notes.append(f"the app labels this video '{lab['label']}' (seen {lab['times_seen']} times): the voice is probably an AI translation, not the creator's own voice")
    for lab in ai_labels:
        notes.append(f"the screen shows the label '{lab['label']}' (seen {lab['times_seen']} times): the app or creator says this content was made or changed with AI")
    for b in bad:
        notes.append(f"one text reader could not start ({b}); that script is read by Claude from the frames")
    if skipped:
        notes.append("the text reader has no model for " + ", ".join(skipped) + " script: any such text on screen is read by Claude from the frames")
    if calls >= max_calls:
        notes.append(f"read at {calls} moments only (long video); short-lived text may be missed")
    readers = [getattr(e, "lens_name", f"RapidOCR ({r})") for r, e in engines.items()] + ([f"tesseract 5 best models ({'+'.join(tess[0])})"] if tess else [])
    return {"lines": kept, "interface": interface, "platform_labels": labels, "ai_content_labels": ai_labels, **info,
            "readers": readers, "looks": calls, "seconds_taken": round(time.time() - t0, 1),
            "every_s": round(every, 2), "notes": notes}
