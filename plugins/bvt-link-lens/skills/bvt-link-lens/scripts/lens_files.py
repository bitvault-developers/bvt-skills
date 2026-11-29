#!/usr/bin/env python3
"""BVT Link Lens file reader 1.2.0: read any attached file safely and pull out what Claude needs to describe it.

Used by lens.py (add, study). Nothing in a file is ever run: Office and PDF files are parsed as data,
macros are only reported, archives are listed and unpacked with size and path limits.
Standard library first; pypdfium2 (PDF), openpyxl (Excel), LibreOffice (old Office formats, page pictures)
and tesseract (scanned pages) are used when present.
"""
import csv, email, email.policy, gzip, hashlib, html, io, json, math, os, re, shutil, sqlite3, subprocess, tarfile, tempfile, zipfile
try:
    from defusedxml import ElementTree as ET  # refuses entity tricks in untrusted XML
except ImportError:
    import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path
from urllib.parse import unquote as urllib_unquote

VIDEO = {".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi", ".3gp", ".ts", ".flv", ".wmv", ".mpg", ".mpeg"}
IMAGE = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".avif", ".bmp", ".tif", ".tiff", ".ico", ".psd"}
AUDIO = {".mp3", ".m4a", ".aac", ".ogg", ".oga", ".opus", ".wav", ".flac", ".wma", ".amr", ".aiff", ".aif", ".caf", ".mka", ".weba", ".3ga", ".spx", ".ac3", ".qta", ".awb", ".m4b"}
EXT = {
    "pdf": {".pdf"}, "doc": {".docx", ".docm", ".doc", ".odt", ".rtf", ".pages"}, "slides": {".pptx", ".pptm", ".ppsx", ".ppt", ".odp", ".key"},
    "sheet": {".xlsx", ".xlsm", ".xls", ".ods", ".numbers"}, "table": {".csv", ".tsv"},
    "data": {".json", ".ndjson", ".jsonl", ".geojson", ".xml", ".yaml", ".yml", ".toml", ".kml", ".gpx", ".plist"},
    "notebook": {".ipynb"}, "html": {".html", ".htm", ".xhtml", ".mhtml"}, "ebook": {".epub"}, "email": {".eml", ".msg"},
    "archive": {".zip", ".tar", ".tgz", ".gz", ".bz2", ".xz", ".7z", ".rar", ".jar", ".apk", ".ipa", ".whl"}, "database": {".sqlite", ".sqlite3", ".db"},
    "vector": {".svg"},
    "code": {".py", ".js", ".jsx", ".ts", ".tsx", ".java", ".kt", ".swift", ".c", ".h", ".cpp", ".hpp", ".cs", ".go", ".rs", ".rb", ".php", ".sh", ".bash",
             ".ps1", ".bat", ".sql", ".sol", ".css", ".scss", ".vue", ".dart", ".lua", ".r", ".m", ".pl", ".gradle", ".dockerfile"},
    "text": {".txt", ".md", ".markdown", ".rst", ".log", ".srt", ".vtt", ".ics", ".vcf", ".ini", ".cfg", ".conf", ".env", ".tex", ".bib", ".text"},
}
LABEL = {"pdf": "PDF document", "doc": "Text document", "slides": "Presentation", "sheet": "Spreadsheet", "table": "Table of data", "data": "Structured data",
         "notebook": "Notebook", "html": "Web page", "ebook": "E-book", "email": "Email", "archive": "Archive", "database": "Database", "vector": "Vector drawing",
         "code": "Source code", "text": "Text", "chat": "Chat export", "binary": "Program or unknown file", "video": "Video", "image": "Image", "audio": "Audio"}
MAGIC = [(b"%PDF", "pdf"), (b"PK\x03\x04", "zip"), (b"\xd0\xcf\x11\xe0", "ole"), (b"\x1f\x8b", "gz"), (b"7z\xbc\xaf\x27\x1c", "7z"), (b"Rar!", "rar"),
         (b"SQLite format 3", "sqlite"), (b"MZ", "Windows program"), (b"\x7fELF", "Linux program"), (b"\xcf\xfa\xed\xfe", "Mac program"),
         (b"\xca\xfe\xba\xbe", "Java class or Mac program"), (b"\x89PNG", "png"), (b"\xff\xd8\xff", "jpeg"), (b"GIF8", "gif"), (b"RIFF", "riff"),
         (b"OggS", "ogg"), (b"ID3", "mp3"), (b"fLaC", "flac"), (b"{\\rtf", "rtf"), (b"BZh", "bz2"), (b"\xfd7zXZ", "xz")]
TEXT_CAP = 600_000
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"
P = "{http://schemas.openxmlformats.org/presentationml/2006/main}"


def run(cmd, timeout=300):
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        return p.returncode, p.stdout, p.stderr
    except FileNotFoundError:
        return 127, "", "not installed"
    except subprocess.TimeoutExpired:
        return 124, "", "timed out"


def short(s, n=200):
    s = re.sub(r"\s+", " ", str(s if s is not None else "")).strip()
    return s if len(s) <= n else s[:n].rstrip() + "…"


def sniff(path):
    with open(path, "rb") as f:
        head = f.read(4096)
    for sig, name in MAGIC:
        if head.startswith(sig):
            return name, head
    return "", head


def looks_text(head):
    if not head:
        return True
    if head.startswith((b"\xff\xfe", b"\xfe\xff", b"\xef\xbb\xbf")):
        return True
    bad = sum(1 for b in head if b < 9 or (13 < b < 32 and b != 27))
    return bad / len(head) < 0.02


def kind_of(path):
    """(kind, label). Media kinds are video, image, audio; everything else is a document kind."""
    path = Path(path)
    ext = path.suffix.lower()
    if path.name.lower() in ("dockerfile", "makefile"):
        return "code", LABEL["code"]
    if ext in VIDEO:
        return "video", LABEL["video"]
    if ext in AUDIO:
        return "audio", LABEL["audio"]
    if ext in IMAGE:
        return "image", LABEL["image"]
    for kind, exts in EXT.items():
        if ext in exts:
            return kind, LABEL[kind]
    magic, head = sniff(path)
    by_magic = {"pdf": "pdf", "zip": "archive", "gz": "archive", "7z": "archive", "rar": "archive", "bz2": "archive", "xz": "archive", "sqlite": "database",
                "png": "image", "jpeg": "image", "gif": "image", "ogg": "audio", "mp3": "audio", "flac": "audio", "rtf": "doc", "ole": "doc"}
    if magic in by_magic:
        return by_magic[magic], LABEL[by_magic[magic]]
    if not magic and looks_text(head):
        return "text", LABEL["text"]
    return "binary", LABEL["binary"]


def decode(raw):
    for bom, enc in ((b"\xef\xbb\xbf", "utf-8-sig"), (b"\xff\xfe", "utf-16"), (b"\xfe\xff", "utf-16")):
        if raw.startswith(bom):
            return raw.decode(enc, "replace"), enc
    try:
        return raw.decode("utf-8"), "utf-8"
    except UnicodeDecodeError:
        try:
            import chardet
            enc = chardet.detect(raw[:200_000]).get("encoding") or "latin-1"
            return raw.decode(enc, "replace"), enc
        except Exception:
            return raw.decode("latin-1", "replace"), "latin-1"


def read_text(path, cap=30_000_000):
    with open(path, "rb") as f:
        raw = f.read(cap)
    return decode(raw)


def luhn(d):
    s, alt = 0, False
    for ch in reversed(d):
        n = int(ch)
        if alt:
            n = n * 2 - 9 if n > 4 else n * 2
        s, alt = s + n, not alt
    return s % 10 == 0


SENSITIVE = [
    ("private key block", r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    ("cloud access key", r"\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_\-]{35}\b|\bgh[pousr]_[0-9A-Za-z]{36,}\b|\bsk-[A-Za-z0-9_\-]{20,}\b|\bxox[baprs]-[0-9A-Za-z\-]{10,}"),
    ("password or secret written in the file", r"(?i)\b(pass(word|wd)?|secret|api[_-]?key|auth[_-]?token|access[_-]?token)\b\s*[:=]\s*\S{6,}"),
    ("64-character hex string (a key or a hash)", r"\b(?:0x)?[0-9a-fA-F]{64}\b"),
    ("email address", r"\b[\w.+-]+@[\w-]+\.[\w.-]{2,}\b"),
    ("Indian PAN number", r"\b[A-Z]{5}[0-9]{4}[A-Z]\b"),
    ("12-digit ID number (such as Aadhaar)", r"(?<!\d)(?<!\d[ -])\d{4}[ -]\d{4}[ -]\d{4}(?![ -]?\d)"),
    ("IBAN bank account number", r"\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b"),
]


def sensitive_scan(text):
    """Counts only. Values are never copied out."""
    text = text[:3_000_000]
    out = []
    for what, pat in SENSITIVE:
        n = len(re.findall(pat, text))
        if n:
            out.append({"what": what, "count": n})
    cards = [re.sub(r"[ -]", "", m) for m in re.findall(r"(?<!\d)(?:\d[ -]?){13,19}(?!\d)", text)]
    cards = [c for c in cards if 13 <= len(c) <= 19 and luhn(c) and len(set(c)) > 1]
    if cards:
        out.append({"what": "payment card number", "count": len(cards)})
    phones = 0
    for m in re.finditer(r"(?<![\w.:/\-])\+?\(?\d[\d \-()]{8,15}\d(?![\w:/\-]|\.\d)", text):
        v = m.group(0)
        digits = re.sub(r"\D", "", v)
        if re.match(r"\d{4}[-/ ]\d{1,2}[-/ ]\d{1,2}", v) or re.search(r"\d{1,2}[-/]\d{1,2}[-/]\d{2,4}", v):
            continue
        if (v.startswith("+") and 10 <= len(digits) <= 14) or (len(digits) == 10 and digits[0] in "6789") or (len(digits) in (11, 12) and digits[0] in "09"):
            phones += 1
    if phones:
        out.append({"what": "phone number", "count": phones})
    seeds = sum(1 for line in text.splitlines() if len(line) < 400 and re.fullmatch(r"\s*(?:\d+[.)]\s*)?(?:[a-z]{3,8}[ ,]+){11}(?:[a-z]{3,8})(?:(?:[ ,]+[a-z]{3,8}){12})?\s*", line))
    if seeds:
        out.append({"what": "possible wallet recovery phrase (12 or 24 plain words)", "count": seeds})
    return out


STOP = set("the a an and or of to in on for with is are was were be been it this that as at by from not have has had you your we our they their i he she his her but if so do does did will would can could may more than then there here what which who when how all any each also into about over out up no yes one two new use used using".split())


def digest(text):
    words = re.findall(r"[^\W\d_]{3,}", text[:2_000_000].lower())
    top = [w for w, _ in Counter(w for w in words if w not in STOP).most_common(25)]
    return {"characters": len(text), "words": len(re.findall(r"\S+", text)), "lines": text.count("\n") + 1, "frequent_words": top, "start": short(text, 700)}


def save_text(text, tdir, n, name, note=None):
    tdir.mkdir(parents=True, exist_ok=True)
    out = tdir / f"{n:02d}-{re.sub(r'[^A-Za-z0-9._-]', '_', name)[-50:]}.md"
    cut = len(text) > TEXT_CAP
    body = text if not cut else text[:TEXT_CAP - 100_000] + "\n\n[... middle left out by the engine: file too long ...]\n\n" + text[-100_000:]
    out.write_text(body, encoding="utf-8")
    return str(out), cut


def xml_root(z, name):
    return ET.fromstring(z.read(name))


def core_props(z):
    out = {}
    try:
        for el in xml_root(z, "docProps/core.xml"):
            tag = el.tag.split("}")[-1]
            if el.text and tag in ("title", "subject", "creator", "lastModifiedBy", "created", "modified", "keywords", "description"):
                out[tag] = short(el.text, 200)
    except Exception:
        pass
    try:
        for el in xml_root(z, "docProps/app.xml"):
            tag = el.tag.split("}")[-1]
            if el.text and tag in ("Application", "Company"):
                out[tag.lower()] = short(el.text, 80)
    except Exception:
        pass
    return out


def soffice_convert(path, fmt, outdir):
    exe = shutil.which("soffice") or shutil.which("libreoffice")
    if not exe:
        return None
    prof = tempfile.mkdtemp(prefix="lens-lo-")
    try:
        run([exe, f"-env:UserInstallation=file://{prof}", "--headless", "--norestore", "--convert-to", fmt, "--outdir", str(outdir), str(path)], 240)
    finally:
        shutil.rmtree(prof, ignore_errors=True)
    got = list(Path(outdir).glob(Path(path).stem + "." + fmt.split(":")[0]))
    return got[0] if got else None


def page_pictures(pdf_path, fdir, prefix, cap, password=None):
    """Render chosen pages of a PDF to JPEG. Returns [{file, time}] for the contact sheets."""
    import pypdfium2 as pdfium
    pdf = pdfium.PdfDocument(str(pdf_path), password=password)
    n = len(pdf)
    if n <= cap:
        pick = list(range(n))
    else:
        first = list(range(min(cap // 2, n)))
        rest = cap - len(first)
        step = (n - len(first)) / rest
        pick = sorted(set(first + [min(int(len(first) + i * step), n - 1) for i in range(rest)]))
    out = []
    for i in pick:
        page = pdf[i]
        scale = min(1100 / max(page.get_width(), 1), 2.0)
        im = page.render(scale=scale).to_pil().convert("RGB")
        name = f"{prefix}p{i + 1:03d}.jpg"
        im.save(fdir / name, quality=80)
        out.append({"file": name, "time": f"page {i + 1}"})
    pdf.close()
    return out


def read_pdf(path, fdir, prefix, cap, opts):
    import pypdfium2 as pdfium
    facts, warn = {}, []
    raw = Path(path).read_bytes()[:50_000_000]
    for flag, what in ((b"/JavaScript", "contains JavaScript"), (b"/Launch", "can launch another program"), (b"/EmbeddedFile", "has files embedded inside"),
                       (b"/AcroForm", "has form fields"), (b"/Sig", "may be digitally signed")):
        if flag in raw:
            warn.append(what)
    try:
        pdf = pdfium.PdfDocument(str(path), password=opts.get("password"))
    except Exception as e:
        return {"facts": {"locked": True}, "text": "", "warnings": warn + [f"could not open: {short(e, 120)}. If it has a password, the user must give it (--password)."]}
    n = len(pdf)
    facts["pages"] = n
    try:
        md = pdf.get_metadata_dict()
        facts.update({k.lower(): short(v, 200) for k, v in md.items() if v and k in ("Title", "Author", "Subject", "Creator", "Producer", "CreationDate", "ModDate")})
    except Exception:
        pass
    try:
        toc = []
        for t in pdf.get_toc():
            title = t.get_title() if hasattr(t, "get_title") else getattr(t, "title", "")
            try:
                page = (t.get_dest().get_index() if hasattr(t, "get_dest") else getattr(t, "page_index", None))
            except Exception:
                page = None
            toc.append({"level": getattr(t, "level", 0), "title": short(title, 120), "page": page + 1 if page is not None else None})
            if len(toc) >= 80:
                break
        if toc:
            facts["outline"] = toc
    except Exception:
        pass
    parts, empty = [], 0
    first = pdf[0] if n else None
    if first is not None:
        facts["page_size_points"] = [round(first.get_width()), round(first.get_height())]
    for i in range(min(n, 3000)):
        try:
            tp = pdf[i].get_textpage()
            t = tp.get_text_range()
        except Exception:
            t = ""
        if len(t.strip()) < 20:
            empty += 1
        parts.append(f"\n\n=== Page {i + 1} ===\n{t.strip()}")
    pdf.close()
    facts["pages_without_text"] = empty
    pics = page_pictures(path, fdir, prefix, cap, opts.get("password")) if cap > 0 else []
    text = "".join(parts)
    if n and empty / n > 0.6:
        warn.append("mostly scanned pictures of pages: read the page pictures; the text layer is empty")
        if shutil.which("tesseract") and pics:
            ocr = []
            for p in pics[:15]:
                code, out, _ = run(["tesseract", str(fdir / p["file"]), "-", "-l", opts.get("ocr_lang") or "eng"], 120)
                if code == 0 and out.strip():
                    ocr.append(f"\n\n=== {p['time']} (machine-read, may contain errors) ===\n{out.strip()}")
            text += "".join(ocr)
            facts["machine_read_pages"] = len(ocr)
    return {"facts": facts, "text": text, "pictures": pics, "warnings": warn}


def docx_text(z):
    root = xml_root(z, "word/document.xml")
    body = root.find(W + "body")
    lines, stats = [], Counter()
    def para(p):
        style = p.find(f"{W}pPr/{W}pStyle")
        sval = (style.get(W + "val") or "") if style is not None else ""
        txt = "".join((t.text or "") if t.tag == W + "t" else "\t" if t.tag == W + "tab" else "\n" if t.tag == W + "br" else "" for t in p.iter() if t.tag in (W + "t", W + "tab", W + "br"))
        m = re.match(r"(?i)heading\s*(\d)", sval)
        if txt.strip():
            if m:
                stats["headings"] += 1
                return "#" * min(int(m.group(1)) + 1, 6) + " " + txt.strip()
            if sval.lower() == "title":
                return "# " + txt.strip()
            if p.find(f"{W}pPr/{W}numPr") is not None or sval.lower().startswith("list"):
                return "- " + txt.strip()
        return txt.strip()
    for el in list(body) if body is not None else []:
        if el.tag == W + "p":
            t = para(el)
            if t:
                lines.append(t)
                stats["paragraphs"] += 1
        elif el.tag == W + "tbl":
            stats["tables"] += 1
            rows = []
            for tr in el.iter(W + "tr"):
                rows.append("| " + " | ".join(short(" ".join(filter(None, (para(p) for p in tc.iter(W + "p")))), 120).replace("|", "/") for tc in tr.findall(W + "tc")) + " |")
            if rows:
                lines.append("\n".join(rows[:1] + ["|" + "---|" * rows[0].count(" | ") + "---|"] + rows[1:]))
    stats["tracked_insertions"] = sum(1 for _ in root.iter(W + "ins"))
    stats["tracked_deletions"] = sum(1 for _ in root.iter(W + "del"))
    return "\n\n".join(lines), stats


def read_doc(path, fdir, prefix, cap, opts, work):
    path = Path(path)
    facts, warn, src = {}, [], path
    if path.suffix.lower() not in (".docx", ".docm"):
        conv = soffice_convert(path, "docx", work)
        if conv:
            src = conv
            facts["converted_from"] = path.suffix.lower()
        else:
            code, out, _ = run(["pandoc", str(path), "-t", "plain", "--wrap=none"], 120)
            if code == 0 and out.strip():
                return {"facts": {"read_with": "pandoc"}, "text": out, "warnings": warn}
            raw, _ = read_text(path, 5_000_000)
            return {"facts": {}, "text": "\n".join(re.findall(r"[^\x00-\x08\x0e-\x1f]{6,}", raw))[:TEXT_CAP],
                    "warnings": ["this format needs LibreOffice to be read properly; only loose text was pulled out"]}
    text, pics = "", []
    try:
        with zipfile.ZipFile(src) as z:
            names = z.namelist()
            text, stats = docx_text(z)
            facts.update({k: v for k, v in stats.items() if v})
            facts.update(core_props(z))
            media = [n for n in names if n.startswith("word/media/")]
            facts["pictures_inside"] = len(media)
            if "word/comments.xml" in names:
                facts["comments"] = sum(1 for _ in xml_root(z, "word/comments.xml").iter(W + "comment"))
            if any(n.endswith("vbaProject.bin") for n in names):
                warn.append("contains macros (small programs). They were not run.")
            for extra in ("word/header1.xml", "word/footer1.xml", "word/footnotes.xml"):
                if extra in names:
                    t = " ".join((e.text or "") for e in xml_root(z, extra).iter(W + "t")).strip()
                    if t:
                        text += f"\n\n[{extra.split('/')[-1].split('.')[0].rstrip('1')}] {short(t, 2000)}"
            if cap > 0:
                from PIL import Image
                k = 0
                for m in media[:8]:
                    try:
                        im = Image.open(io.BytesIO(z.read(m))).convert("RGB")
                        if min(im.size) < 80:
                            continue
                        k += 1
                        im.thumbnail((1200, 1200))
                        name = f"{prefix}img{k:02d}.jpg"
                        im.save(fdir / name, quality=82)
                        pics.append({"file": name, "time": f"picture {k}"})
                    except Exception:
                        pass
    except zipfile.BadZipFile:
        warn.append("not a valid Word file")
    if cap > 0:
        pdf = soffice_convert(path, "pdf", work)
        if pdf:
            try:
                pages = page_pictures(pdf, fdir, prefix, cap)
                import pypdfium2 as pdfium
                d = pdfium.PdfDocument(str(pdf)); facts.setdefault("pages", len(d)); d.close()
                pics = pages + pics
            except Exception as e:
                warn.append(f"page pictures failed: {short(e, 80)}")
    return {"facts": facts, "text": text, "pictures": pics, "warnings": warn}


def read_slides(path, fdir, prefix, cap, opts, work):
    path = Path(path)
    facts, warn, src = {}, [], path
    if path.suffix.lower() not in (".pptx", ".pptm", ".ppsx"):
        conv = soffice_convert(path, "pptx", work)
        if not conv:
            return {"facts": {}, "text": "", "warnings": ["this format needs LibreOffice to be read"]}
        src = conv
    parts = []
    try:
        with zipfile.ZipFile(src) as z:
            names = z.namelist()
            order = sorted((n for n in names if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)), key=lambda n: int(re.findall(r"\d+", n)[-1]))
            try:
                rels = {r.get("Id"): r.get("Target") for r in xml_root(z, "ppt/_rels/presentation.xml.rels")}
                ids = [s.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id") for s in xml_root(z, "ppt/presentation.xml").iter(P + "sldId")]
                o2 = ["ppt/" + rels[i].lstrip("/").replace("ppt/", "") for i in ids if i in rels]
                if o2 and all(n in names for n in o2):
                    order = o2
            except Exception:
                pass
            facts["slides"] = len(order)
            facts.update(core_props(z))
            pics_n = vids = charts = 0
            for k, name in enumerate(order, 1):
                root = xml_root(z, name)
                title, body = "", []
                for sp in root.iter(P + "sp"):
                    ph = sp.find(f"{P}nvSpPr/{P}nvPr/{P}ph")
                    paras = ["".join(t.text or "" for t in p.iter(A + "t")).strip() for p in sp.iter(A + "p")]
                    paras = [p for p in paras if p]
                    if ph is not None and ph.get("type") in ("title", "ctrTitle") and paras and not title:
                        title = " ".join(paras)
                    else:
                        body += paras
                for tbl in root.iter(A + "tbl"):
                    for tr in tbl.iter(A + "tr"):
                        body.append("| " + " | ".join(short("".join(t.text or "" for t in tc.iter(A + "t")), 80) for tc in tr.findall(A + "tc")) + " |")
                p_here = sum(1 for _ in root.iter(P + "pic"))
                pics_n += p_here
                vids += len(re.findall(rb"<a:videoFile", z.read(name)))
                charts += len(re.findall(rb"/chart\"", z.read(name)))
                notes = ""
                rel = f"ppt/slides/_rels/{name.split('/')[-1]}.rels"
                if rel in names:
                    for r in xml_root(z, rel):
                        if "notesSlide" in (r.get("Type") or ""):
                            nn = "ppt/" + r.get("Target").replace("../", "")
                            if nn in names:
                                notes = " ".join(t.text or "" for t in xml_root(z, nn).iter(A + "t")).strip()
                parts.append(f"=== Slide {k}{': ' + title if title else ''} ===\n" + "\n".join(body) + (f"\n[pictures on slide: {p_here}]" if p_here else "") + (f"\n[speaker notes] {notes}" if notes and not notes.isdigit() else ""))
            facts.update({"pictures": pics_n, "videos": vids, "charts": charts})
            if any(n.endswith("vbaProject.bin") for n in names):
                warn.append("contains macros (small programs). They were not run.")
    except zipfile.BadZipFile:
        warn.append("not a valid presentation file")
    pics = []
    if cap > 0:
        pdf = soffice_convert(path, "pdf", work)
        if pdf:
            try:
                pics = [{"file": p["file"], "time": p["time"].replace("page", "slide")} for p in page_pictures(pdf, fdir, prefix, cap)]
            except Exception as e:
                warn.append(f"slide pictures failed: {short(e, 80)}")
        else:
            warn.append("no slide pictures (LibreOffice is not installed): described from the text only")
    return {"facts": facts, "text": "\n\n".join(parts), "pictures": pics, "warnings": warn}


def col_summary(header, rows):
    cols = []
    width = max([len(header)] + [len(r) for r in rows[:2000]] or [0])
    for c in range(min(width, 60)):
        vals = [r[c] for r in rows if c < len(r) and r[c] not in (None, "")]
        nums = []
        for v in vals:
            if isinstance(v, bool):
                continue
            if isinstance(v, (int, float)):
                nums.append(float(v))
            else:
                try:
                    nums.append(float(str(v).replace(",", "").replace("%", "").strip()))
                except ValueError:
                    pass
        info = {"name": short(header[c] if c < len(header) and header[c] not in (None, "") else f"column {c + 1}", 60), "filled": len(vals), "empty": len(rows) - len(vals)}
        dates = [str(v)[:10] for v in vals if hasattr(v, "isoformat") or re.match(r"\d{4}-\d{2}-\d{2}", str(v))]
        if vals and len(dates) >= 0.8 * len(vals):
            info.update({"type": "date", "earliest": min(dates), "latest": max(dates), "different_values": len(set(dates))})
        elif vals and len(nums) >= 0.8 * len(vals):
            info.update({"type": "number", "min": min(nums), "max": max(nums), "sum": round(sum(nums), 4), "mean": round(sum(nums) / len(nums), 4)})
        elif vals:
            texts = [short(v, 60) for v in vals]
            cnt = Counter(texts)
            info.update({"type": "text", "different_values": len(cnt), "most_common": [f"{k} ({n})" for k, n in cnt.most_common(4)]})
        cols.append(info)
    return cols


def table_md(header, rows, max_rows=40, max_cols=20):
    cell = lambda v: short("" if v is None else v, 40).replace("|", "/")
    head = [cell(h) for h in header[:max_cols]]
    out = ["| " + " | ".join(head) + " |", "|" + "---|" * len(head)]
    out += ["| " + " | ".join(cell(r[c] if c < len(r) else "") for c in range(len(head))) + " |" for r in rows[:max_rows]]
    return "\n".join(out)


def read_sheet(path, opts, work, fdir=None, prefix="", cap=0):
    path = Path(path)
    facts, warn, src = {}, [], path
    if path.suffix.lower() not in (".xlsx", ".xlsm"):
        conv = soffice_convert(path, "xlsx", work)
        if not conv:
            return {"facts": {}, "text": "", "warnings": ["this format needs LibreOffice to be read"]}
        src = conv
    try:
        import openpyxl
    except Exception:
        return {"facts": {}, "text": "", "warnings": ["openpyxl is not installed: pip install openpyxl"]}
    with zipfile.ZipFile(src) as z:
        names = z.namelist()
        facts.update(core_props(z))
        facts["charts"] = len([n for n in names if re.fullmatch(r"xl/charts/chart\d+\.xml", n)])
        facts["pictures"] = len([n for n in names if n.startswith("xl/media/")])
        if any(n.endswith("vbaProject.bin") for n in names):
            warn.append("contains macros (small programs). They were not run.")
        if any(n.startswith("xl/externalLinks/") for n in names):
            warn.append("pulls values from other files (external links)")
        formulas = 0
        for n in names:
            if re.fullmatch(r"xl/worksheets/sheet\d+\.xml", n) and z.getinfo(n).file_size < 60_000_000:
                formulas += len(re.findall(rb"<f[ >]", z.read(n)))
        facts["formulas"] = formulas
    wb = openpyxl.load_workbook(src, read_only=True, data_only=True)
    sheets, parts = [], []
    for ws in wb.worksheets[:40]:
        rows = []
        for r in ws.iter_rows(values_only=True):
            if any(v not in (None, "") for v in r):
                rows.append(list(r))
            if len(rows) >= 20000:
                break
        if not rows:
            sheets.append({"name": ws.title, "state": ws.sheet_state, "rows": 0})
            continue
        width = max(len(r) for r in rows)
        while width and all((len(r) < width or r[width - 1] in (None, "")) for r in rows):
            width -= 1
        rows = [r[:width] for r in rows]
        header, data = rows[0], rows[1:]
        total_row = bool(data) and any(isinstance(v, str) and re.fullmatch(r"(?i)\s*(grand\s+)?(sub\s*)?totals?\s*:?\s*", v) for v in data[-1])
        sheets.append({"name": ws.title, "state": ws.sheet_state, "rows": len(rows), "more_rows_not_read": len(rows) >= 20000, "columns": width,
                       "last_row_is_a_total": total_row, "column_details": col_summary(header, data[:-1] if total_row else data)})
        parts.append(f"=== Sheet: {ws.title} ({len(rows)} rows × {width} columns{', hidden' if ws.sheet_state != 'visible' else ''}) ===\n" + table_md(header, data))
    wb.close()
    facts["sheets"] = sheets
    if formulas and not any(s.get("rows") for s in sheets):
        warn.append("cells have formulas but no saved results")
    pics = []
    if cap > 0 and fdir is not None and (facts["charts"] or facts["pictures"]) and Path(path).stat().st_size < 15_000_000:
        pdf = soffice_convert(path, "pdf", work)
        if pdf:
            try:
                pics = [{"file": p["file"], "time": "printed " + p["time"]} for p in page_pictures(pdf, fdir, prefix, min(cap, 8))]
            except Exception as e:
                warn.append(f"chart pictures failed: {short(e, 80)}")
    return {"facts": facts, "text": "\n\n".join(parts), "pictures": pics, "warnings": warn}


def read_table(path):
    text, enc = read_text(path, 80_000_000)
    sample = text[:20000]
    try:
        dialect = csv.Sniffer().sniff(sample, delimiters=",;\t|")
    except Exception:
        dialect = csv.excel_tab if Path(path).suffix.lower() == ".tsv" else csv.excel
    rows = []
    for r in csv.reader(io.StringIO(text), dialect):
        if any(c.strip() for c in r):
            rows.append(r)
        if len(rows) >= 200_000:
            break
    if not rows:
        return {"facts": {"rows": 0}, "text": "", "warnings": ["empty table"]}
    header, data = rows[0], rows[1:]
    facts = {"encoding": enc, "separator": {",": "comma", ";": "semicolon", "\t": "tab", "|": "bar"}.get(dialect.delimiter, dialect.delimiter), "rows": len(rows),
             "more_rows_not_read": len(rows) >= 200_000, "columns": len(header), "column_details": col_summary(header, data)}
    return {"facts": facts, "text": table_md(header, data, 60), "warnings": []}


def shape(v, depth=0):
    if isinstance(v, dict):
        return {"type": "object", "keys": len(v), "fields": {short(k, 40): shape(x, depth + 1) for k, x in list(v.items())[:25]} if depth < 3 else "..."}
    if isinstance(v, list):
        return {"type": "list", "items": len(v), "each": shape(v[0], depth + 1) if v and depth < 3 else None}
    return type(v).__name__ if v is not None else "empty"


def read_data(path):
    text, enc = read_text(path, 60_000_000)
    ext = Path(path).suffix.lower()
    facts, warn = {"encoding": enc}, []
    try:
        if ext in (".json", ".geojson"):
            facts["structure"] = shape(json.loads(text))
        elif ext in (".ndjson", ".jsonl"):
            lines = [l for l in text.splitlines() if l.strip()]
            facts.update({"records": len(lines), "structure_of_first": shape(json.loads(lines[0])) if lines else None})
        elif ext in (".xml", ".kml", ".gpx", ".plist"):
            root = ET.fromstring(text.encode("utf-8"))
            facts.update({"root": root.tag.split("}")[-1], "elements": dict(Counter(e.tag.split("}")[-1] for e in root.iter()).most_common(20))})
    except Exception as e:
        warn.append(f"could not parse as {ext[1:]}: {short(e, 100)}. Read as plain text.")
    return {"facts": facts, "text": text, "warnings": warn}


def html_text(raw, main_only=False):
    raw = re.sub(r"(?is)<!--.*?-->", " ", raw)
    raw = re.sub(r"(?is)<(script|style|noscript|svg|template)[^>]*>.*?</\1>", " ", raw)
    if main_only:
        full = len(raw)
        best = max(re.findall(r"(?is)<article\b[^>]*>.*?</article>", raw) + re.findall(r"(?is)<main\b[^>]*>.*</main>", raw), key=len, default="")
        if len(best) > max(1500, full * 0.15):
            raw = best
        raw = re.sub(r"(?is)<(nav|header|footer|aside|form|button|select)\b[^>]*>.*?</\1>", " ", raw)
    raw = re.sub(r"(?i)<br\s*/?>|</(p|div|li|tr|h[1-6]|section|article)>", "\n", raw)
    raw = re.sub(r"(?i)<h([1-6])[^>]*>", lambda m: "\n" + "#" * int(m.group(1)) + " ", raw)
    text = html.unescape(re.sub(r"<[^>]+>", " ", raw))
    text = "\n".join(l.strip() for l in re.sub(r"[ \t\xa0]+", " ", text).splitlines())
    return re.sub(r"\n{3,}", "\n\n", text).strip()


def read_html(path):
    raw, enc = read_text(path, 20_000_000)
    g = lambda pat: short(html.unescape((re.search(pat, raw, re.I | re.S) or [None, ""])[1]), 300)
    links = re.findall(r'(?i)<a\s[^>]*href=["\']([^"\']+)', raw)
    facts = {"title": g(r"<title[^>]*>(.*?)</title>"), "description": g(r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']*)'),
             "headings": [short(html.unescape(re.sub(r"<[^>]+>", "", h)), 120) for h in re.findall(r"(?is)<h[1-3][^>]*>(.*?)</h[1-3]>", raw)][:40],
             "links": len(links), "links_to_other_sites": len([l for l in links if l.startswith("http")]), "pictures": len(re.findall(r"(?i)<img\s", raw)),
             "scripts": len(re.findall(r"(?i)<script\b", raw)), "forms": len(re.findall(r"(?i)<form\b", raw))}
    return {"facts": {k: v for k, v in facts.items() if v not in ("", [], None)}, "text": html_text(raw, True), "warnings": []}


def read_epub(path, fdir, prefix, cap):
    facts, warn, parts, pics = {}, [], [], []
    with zipfile.ZipFile(path) as z:
        names = set(z.namelist())
        opf = re.search(r'full-path="([^"]+)"', z.read("META-INF/container.xml").decode("utf-8", "ignore")).group(1)
        root = xml_root(z, opf)
        base = opf.rsplit("/", 1)[0] + "/" if "/" in opf else ""
        for el in root.iter():
            tag = el.tag.split("}")[-1]
            if tag in ("title", "creator", "language", "publisher", "date", "identifier", "subject", "description") and el.text and tag not in facts:
                facts[tag] = short(html.unescape(re.sub(r"<[^>]+>", "", el.text)), 300)
        items = {i.get("id"): i for i in root.iter() if i.tag.split("}")[-1] == "item"}
        spine = [items[r.get("idref")].get("href") for r in root.iter() if r.tag.split("}")[-1] == "itemref" and r.get("idref") in items]
        facts["sections"] = len(spine)
        total = 0
        for href in spine:
            name = base + href.split("#")[0]
            name = urllib_unquote(name)
            if name in names and total < 3_000_000:
                t = html_text(z.read(name).decode("utf-8", "ignore"))
                total += len(t)
                parts.append(t)
        cover = next((i.get("href") for i in items.values() if "cover" in (i.get("id") or "").lower() and (i.get("media-type") or "").startswith("image/")), None)
        if cover and base + cover in names and cap > 0:
            try:
                from PIL import Image
                im = Image.open(io.BytesIO(z.read(base + cover))).convert("RGB")
                im.thumbnail((1000, 1400))
                im.save(fdir / f"{prefix}cover.jpg", quality=82)
                pics.append({"file": f"{prefix}cover.jpg", "time": "cover"})
            except Exception:
                pass
    return {"facts": facts, "text": "\n\n".join(parts), "pictures": pics, "warnings": warn}


def read_email(path):
    path = Path(path)
    if path.suffix.lower() == ".msg":
        try:
            import extract_msg
            m = extract_msg.Message(str(path))
            facts = {"from": m.sender, "to": m.to, "cc": m.cc, "subject": m.subject, "date": str(m.date), "attachments": [{"name": a.longFilename or a.shortFilename} for a in m.attachments]}
            return {"facts": {k: v for k, v in facts.items() if v}, "text": m.body or "", "warnings": []}
        except Exception:
            raw, _ = read_text(path, 5_000_000)
            return {"facts": {}, "text": "\n".join(re.findall(r"[^\x00-\x08\x0e-\x1f]{8,}", raw.replace("\x00", "")))[:TEXT_CAP],
                    "warnings": ["Outlook .msg needs the extract-msg package to be read properly; only loose text was pulled out"]}
    msg = email.message_from_bytes(path.read_bytes()[:60_000_000], policy=email.policy.default)
    facts = {k.lower(): short(msg.get(k), 400) for k in ("From", "To", "Cc", "Subject", "Date", "Reply-To") if msg.get(k)}
    body = msg.get_body(preferencelist=("plain", "html"))
    text = ""
    if body is not None:
        try:
            text = body.get_content()
            if body.get_content_type() == "text/html":
                text = html_text(text)
        except Exception:
            pass
    atts = []
    for part in msg.iter_attachments():
        try:
            size = len(part.get_payload(decode=True) or b"")
        except Exception:
            size = 0
        atts.append({"name": short(part.get_filename() or "(no name)", 120), "type": part.get_content_type(), "size_kb": round(size / 1024, 1)})
    facts["attachments"] = atts
    facts["authentication"] = short(msg.get("Authentication-Results"), 300) if msg.get("Authentication-Results") else None
    return {"facts": {k: v for k, v in facts.items() if v not in (None, [])}, "text": text, "warnings": []}


def safe_member(name):
    return not (name.startswith(("/", "\\")) or ".." in Path(name).parts or re.match(r"^[A-Za-z]:", name))


def read_archive(path, work, opts):
    path = Path(path)
    facts, warn, entries, inner = {}, [], [], []
    low = path.name.lower()
    lim_files, lim_bytes = 15, 300_000_000
    out = Path(work) / "inside"
    try:
        if zipfile.is_zipfile(path):
            with zipfile.ZipFile(path) as z:
                infos = [i for i in z.infolist() if not i.is_dir()]
                total = sum(i.file_size for i in infos)
                packed = sum(i.compress_size for i in infos) or 1
                locked = any(i.flag_bits & 1 for i in infos)
                entries = [{"name": short(i.filename, 160), "size_kb": round(i.file_size / 1024, 1)} for i in infos]
                facts.update({"files": len(infos), "unpacked_mb": round(total / 1e6, 2), "password_protected": locked})
                if low.endswith(".apk"):
                    facts["android_app"] = "AndroidManifest.xml" in z.namelist()
                if locked:
                    warn.append("password protected: contents listed by name only")
                elif total > 2_000_000_000 or total / packed > 150:
                    warn.append("unpacks to an unusually large size: listed only, not unpacked")
                else:
                    got = 0
                    for i in sorted(infos, key=lambda i: i.file_size):
                        if len(inner) >= lim_files or got + i.file_size > lim_bytes or not safe_member(i.filename):
                            continue
                        k, _ = kind_of(Path(i.filename).name)
                        if k in ("binary", "archive", "video") or i.file_size == 0 or i.file_size > 80_000_000:
                            continue
                        dst = out / f"{len(inner) + 1:02d}" / Path(i.filename).name
                        dst.parent.mkdir(parents=True, exist_ok=True)
                        with z.open(i) as srcf, open(dst, "wb") as f:
                            shutil.copyfileobj(srcf, f)
                        got += i.file_size
                        inner.append((i.filename, dst))
        elif tarfile.is_tarfile(path):
            with tarfile.open(path) as t:
                members = [m for m in t.getmembers() if m.isfile()]
                total = sum(m.size for m in members)
                entries = [{"name": short(m.name, 160), "size_kb": round(m.size / 1024, 1)} for m in members]
                facts.update({"files": len(members), "unpacked_mb": round(total / 1e6, 2)})
                got = 0
                for m in sorted(members, key=lambda m: m.size):
                    if len(inner) >= lim_files or got + m.size > lim_bytes or not safe_member(m.name):
                        continue
                    k, _ = kind_of(Path(m.name).name)
                    if k in ("binary", "archive", "video") or m.size == 0 or m.size > 80_000_000:
                        continue
                    dst = out / f"{len(inner) + 1:02d}" / Path(m.name).name
                    dst.parent.mkdir(parents=True, exist_ok=True)
                    with t.extractfile(m) as srcf, open(dst, "wb") as f:
                        shutil.copyfileobj(srcf, f)
                    got += m.size
                    inner.append((m.name, dst))
        elif low.endswith(".gz"):
            dst = out / "01" / path.stem
            dst.parent.mkdir(parents=True, exist_ok=True)
            with gzip.open(path) as srcf, open(dst, "wb") as f:
                n = 0
                while True:
                    b = srcf.read(1 << 20)
                    if not b or n > lim_bytes:
                        break
                    n += len(b)
                    f.write(b)
            facts.update({"files": 1, "unpacked_mb": round(n / 1e6, 2)})
            entries = [{"name": path.stem, "size_kb": round(n / 1024, 1)}]
            inner.append((path.stem, dst))
        else:
            tool = shutil.which("7z") or shutil.which("7zz") or shutil.which("unrar")
            if tool:
                code, o, _ = run([tool, "l", str(path)], 120)
                facts["listing"] = short(o, 6000) if code == 0 else None
            warn.append("this archive type is listed only when 7-Zip or unrar is installed; its files were not opened")
    except Exception as e:
        warn.append(f"could not open the archive: {short(e, 120)}")
    unsafe = [e["name"] for e in entries if not safe_member(e["name"])]
    if unsafe:
        warn.append(f"{len(unsafe)} file(s) inside try to write outside the folder (unsafe path): not unpacked")
    by_ext = Counter(Path(e["name"]).suffix.lower() or "(none)" for e in entries)
    facts["file_types"] = dict(by_ext.most_common(15))
    facts["largest"] = sorted(entries, key=lambda e: -e["size_kb"])[:10]
    text = "\n".join(f"{e['size_kb']:>12.1f} KB  {e['name']}" for e in entries[:3000])
    return {"facts": facts, "text": text, "warnings": warn, "inner": inner}


def read_database(path):
    facts, parts, warn = {}, [], []
    try:
        con = sqlite3.connect(f"file:{Path(path).resolve().as_posix()}?mode=ro", uri=True, timeout=5)
        cur = con.cursor()
        objs = cur.execute("select type, name from sqlite_master where type in ('table','view') and name not like 'sqlite_%' order by type, name").fetchall()
        tables = []
        for typ, name in objs[:60]:
            q = '"' + name.replace('"', '""') + '"'
            cols = [f"{c[1]} ({c[2] or 'any'})" for c in cur.execute(f"pragma table_info({q})").fetchall()]
            try:
                count = cur.execute(f"select count(*) from {q}").fetchone()[0]
                sample = cur.execute(f"select * from {q} limit 5").fetchall()
            except Exception:
                count, sample = None, []
            tables.append({"name": name, "type": typ, "rows": count, "columns": cols})
            head = [c.split(" (")[0] for c in cols]
            parts.append(f"=== {typ} {name} ({count} rows) ===\n" + table_md(head, [list(r) for r in sample]))
        con.close()
        facts["tables"] = tables
    except Exception as e:
        warn.append(f"could not open as a SQLite database: {short(e, 120)}")
    return {"facts": facts, "text": "\n\n".join(parts), "warnings": warn}


CHAT_LINE = re.compile(r"^‎?\[?(\d{1,2}[/.\-]\d{1,2}[/.\-]\d{2,4}),?\s+(\d{1,2}[:.]\d{2})(?::\d{2})?\s*(?:[APap]\.?[Mm]\.?)?\]?\s*(?:-\s*)?([^:\n]{1,60}?):\s(.*)$")


def chat_facts(text):
    people, days, hours, n, media, links = Counter(), Counter(), Counter(), 0, 0, 0
    first = last = None
    for line in text.splitlines():
        m = CHAT_LINE.match(line)
        if not m:
            continue
        n += 1
        people[m.group(3).strip()] += 1
        days[m.group(1)] += 1
        hours[m.group(2).split(":")[0].split(".")[0].zfill(2)] += 1
        first = first or m.group(1)
        last = m.group(1)
        body = m.group(4)
        media += bool(re.search(r"(?i)<media omitted>|<attached:|\b(image|video|audio|sticker|GIF|document) omitted\b", body))
        links += len(re.findall(r"https?://", body))
    return {"messages": n, "people": len(people), "messages_per_person": dict(people.most_common(30)), "first_day": first, "last_day": last,
            "days_with_messages": len(days), "busiest_days": dict(days.most_common(3)), "busiest_hours": dict(hours.most_common(3)), "media_messages": media, "links": links}


def read_plain(path, kind):
    text, enc = read_text(path)
    ext = Path(path).suffix.lower()
    facts, warn = {"encoding": enc}, []
    head_lines = text.splitlines()[:60]
    if kind == "text" and sum(1 for l in head_lines if CHAT_LINE.match(l)) >= max(3, len([l for l in head_lines if l.strip()]) // 3):
        kind = "chat"
        facts.update(chat_facts(text))
    elif kind == "notebook":
        try:
            nb = json.loads(text)
            cells = nb.get("cells", [])
            facts.update({"cells": len(cells), "code_cells": sum(c.get("cell_type") == "code" for c in cells), "text_cells": sum(c.get("cell_type") == "markdown" for c in cells),
                          "cells_with_output": sum(bool(c.get("outputs")) for c in cells), "language": (nb.get("metadata", {}).get("kernelspec", {}) or {}).get("language")})
            text = "\n\n".join(f"--- {c.get('cell_type')} cell {k} ---\n" + "".join(c.get("source", [])) for k, c in enumerate(cells, 1))
        except Exception as e:
            warn.append(f"could not parse the notebook: {short(e, 80)}")
    elif kind == "code":
        facts.update({"language_by_extension": ext[1:] or Path(path).name.lower(), "functions_or_classes": len(re.findall(r"(?m)^\s*(?:async\s+)?(?:def|function|class|func|fn|interface|contract)\s+\w+", text)),
                      "imports": len(re.findall(r"(?m)^\s*(?:import|from|require\(|#include|using|use)\b", text)), "todo_notes": len(re.findall(r"(?i)\b(TODO|FIXME|HACK|XXX)\b", text)),
                      "longest_line": max((len(l) for l in text.splitlines()), default=0)})
    elif ext in (".srt", ".vtt"):
        cues = re.findall(r"(\d{1,2}:\d{2}:\d{2})[.,]\d+\s+-->\s+(\d{1,2}:\d{2}:\d{2})", text)
        facts.update({"subtitle_cues": len(cues), "ends_at": cues[-1][1] if cues else None})
    elif ext == ".ics":
        facts["calendar_events"] = text.count("BEGIN:VEVENT")
    elif ext == ".vcf":
        facts["contacts"] = text.count("BEGIN:VCARD")
    elif ext == ".log" or re.search(r"(?m)^\S*\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}", text[:5000]):
        lv = Counter(m.upper() for m in re.findall(r"(?i)\b(ERROR|WARN(?:ING)?|INFO|DEBUG|FATAL|CRITICAL)\b", text[:5_000_000]))
        stamps = re.findall(r"\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}", text)
        if lv or stamps:
            facts.update({"log_levels": dict(lv), "first_time": stamps[0] if stamps else None, "last_time": stamps[-1] if stamps else None})
    return kind, {"facts": {k: v for k, v in facts.items() if v is not None}, "text": text, "warnings": warn}


def read_vector(path, fdir, prefix, cap):
    text, enc = read_text(path, 20_000_000)
    facts = {"size_attributes": short(" ".join(re.findall(r'(?:width|height|viewBox)="[^"]+"', text[:3000])[:3]), 120),
             "shapes": len(re.findall(r"<(path|rect|circle|ellipse|line|polygon|polyline)\b", text)), "text_items": len(re.findall(r"<text\b", text)),
             "scripts": len(re.findall(r"(?i)<script\b", text)), "outside_links": len(re.findall(r'(?i)(?:href|src)="https?://', text))}
    pics, warn = [], []
    if facts["scripts"]:
        warn.append("contains scripts. They were not run.")
    if cap > 0:
        try:
            from playwright.sync_api import sync_playwright
            import glob
            with sync_playwright() as p:
                exes = [None] + sorted(glob.glob("/opt/pw-browsers/chromium-*/chrome-linux*/chrome"), reverse=True)
                for exe in exes:
                    try:
                        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
                        ctx = b.new_context(java_script_enabled=False, viewport={"width": 1000, "height": 1000})
                        ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:", "data:")) else r.abort())
                        pg = ctx.new_page()
                        pg.goto(Path(path).resolve().as_uri())
                        el = pg.locator("svg").first
                        box = el.bounding_box() if el.count() else None
                        if box and 20 <= box["width"] <= 1000 and 20 <= box["height"] <= 1000:
                            el.screenshot(path=str(fdir / f"{prefix}drawing.png"))
                        else:
                            pg.screenshot(path=str(fdir / f"{prefix}drawing.png"))
                        b.close()
                        from PIL import Image
                        Image.open(fdir / f"{prefix}drawing.png").convert("RGB").save(fdir / f"{prefix}drawing.jpg", quality=85)
                        (fdir / f"{prefix}drawing.png").unlink()
                        pics.append({"file": f"{prefix}drawing.jpg", "time": "drawing"})
                        break
                    except Exception:
                        continue
        except Exception:
            pass
    words = [short(html.unescape(re.sub(r"<[^>]+>", " ", t)), 300) for t in re.findall(r"(?is)<(?:text|title|desc)\b[^>]*>(.*?)</(?:text|title|desc)>", text)]
    return {"facts": facts, "text": "\n".join(w for w in words if w), "pictures": pics, "warnings": warn}


def read_binary(path):
    magic, head = sniff(path)
    size = Path(path).stat().st_size
    with open(path, "rb") as f:
        chunk = f.read(4_000_000)
    cnt = Counter(chunk)
    ent = -sum(c / len(chunk) * math.log2(c / len(chunk)) for c in cnt.values()) if chunk else 0
    strings = [s.decode("ascii", "ignore") for s in re.findall(rb"[\x20-\x7e]{8,120}", chunk)]
    keep = [s for s in strings if re.search(r"https?://|\.(dll|exe|so|dylib|com|org|net|io)\b|version|copyright|[A-Za-z]{4,} [A-Za-z]{4,}", s, re.I)][:60]
    facts = {"detected_as": magic or "unknown", "randomness_0_to_8": round(ent, 2),
             "looks": "compressed or encrypted" if ent > 7.5 else "structured program or data" if ent > 4 else "mostly text or empty space"}
    return {"facts": facts, "text": "Readable fragments found inside (not the full file):\n" + "\n".join(keep),
            "warnings": ["this file was not opened or run; only its type, size and readable fragments were looked at"]}


def image_facts(path):
    """Camera and file details of a picture. Location is reported as present, with coordinates kept separate."""
    out = {}
    try:
        from PIL import Image, ExifTags
        im = Image.open(path)
        out.update({"format": im.format, "width": im.width, "height": im.height, "colour_mode": im.mode, "frames": getattr(im, "n_frames", 1),
                    "has_transparency": im.mode in ("RGBA", "LA") or "transparency" in im.info})
        dpi = im.info.get("dpi")
        if dpi:
            out["dpi"] = [round(float(x)) for x in dpi[:2]]
        ex = im.getexif()
        if ex:
            names = {ExifTags.TAGS.get(k, k): v for k, v in ex.items()}
            try:
                names.update({ExifTags.TAGS.get(k, k): v for k, v in ex.get_ifd(0x8769).items()})
            except Exception:
                pass
            for k in ("Make", "Model", "LensModel", "Software", "DateTimeOriginal", "DateTime", "ExposureTime", "FNumber", "ISOSpeedRatings", "FocalLength", "Orientation", "Artist", "Copyright"):
                if names.get(k) not in (None, ""):
                    out[k] = short(names[k], 80)
            try:
                gps = ex.get_ifd(0x8825)
                if gps and 2 in gps and 4 in gps:
                    deg = lambda v, ref: round((float(v[0]) + float(v[1]) / 60 + float(v[2]) / 3600) * (-1 if ref in ("S", "W") else 1), 5)
                    out["location_in_file"] = True
                    out["location_coordinates"] = [deg(gps[2], gps.get(1)), deg(gps[4], gps.get(3))]
            except Exception:
                pass
    except Exception as e:
        out["note"] = short(e, 80)
    return out


def study_file(path, work, n, cap=12, opts=None, depth=0):
    """Read one file. Returns a dict for study.json; writes text to <work>/text and pictures to <work>/frames."""
    opts = opts or {}
    path, work = Path(path), Path(work)
    fdir, tdir = work / "frames", work / "text"
    fdir.mkdir(parents=True, exist_ok=True)
    tmp = Path(tempfile.mkdtemp(prefix="lens-file-"))
    kind, label = kind_of(path)
    magic, _ = sniff(path)
    prefix = f"d{n:02d}_"
    size = path.stat().st_size
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    out = {"file": path.name, "kind": kind, "label": label, "size_kb": round(size / 1024, 1), "sha256": h.hexdigest(), "detected_as": magic or None}
    try:
        if magic == "ole" and kind == "doc" and path.suffix.lower() in (".xls", ".ppt", ".msg"):
            kind = {"xls": "sheet", "ppt": "slides", "msg": "email"}[path.suffix.lower()[1:]]
        if kind == "pdf":
            r = read_pdf(path, fdir, prefix, cap, opts)
        elif kind == "doc":
            r = read_doc(path, fdir, prefix, cap, opts, tmp)
        elif kind == "slides":
            r = read_slides(path, fdir, prefix, cap, opts, tmp)
        elif kind == "sheet":
            r = read_sheet(path, opts, tmp, fdir, prefix, cap)
        elif kind == "table":
            r = read_table(path)
        elif kind == "data":
            r = read_data(path)
        elif kind == "html":
            r = read_html(path)
        elif kind == "ebook":
            r = read_epub(path, fdir, prefix, cap)
        elif kind == "email":
            r = read_email(path)
        elif kind == "archive":
            r = read_archive(path, work / f"inside-{n:02d}", opts) if depth == 0 else {"facts": {}, "text": "", "warnings": ["archive inside an archive: listed only"]}
        elif kind == "database":
            r = read_database(path)
        elif kind == "vector":
            r = read_vector(path, fdir, prefix, cap)
        elif kind in ("text", "code", "notebook"):
            kind, r = read_plain(path, kind)
            out["kind"], out["label"] = kind, LABEL[kind]
        else:
            r = read_binary(path)
    except Exception as e:
        r = {"facts": {}, "text": "", "warnings": [f"could not read this file: {short(e, 160)}"]}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    text = r.get("text") or ""
    out["facts"] = r.get("facts") or {}
    out["warnings"] = r.get("warnings") or []
    if text.strip():
        out["text_file"], cut = save_text(text, tdir, n, path.name)
        out["digest"] = digest(text)
        out["sensitive"] = sensitive_scan(text)
        if cut:
            out["warnings"].append("very long: the saved text keeps the start and the end, with the middle left out")
    else:
        out["warnings"].append("no readable text found in this file")
    out["pictures"] = r.get("pictures") or []
    if r.get("inner"):
        out["inside"] = []
        for k, (name, p) in enumerate(r["inner"], 1):
            sub = study_file(p, work, n * 100 + k, min(cap, 6), opts, depth + 1)
            sub["path_in_archive"] = name
            out["inside"].append(sub)
        shutil.rmtree(work / f"inside-{n:02d}", ignore_errors=True)
    return out
