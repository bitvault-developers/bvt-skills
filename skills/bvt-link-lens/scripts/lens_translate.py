#!/usr/bin/env python3
"""BVT Link Lens translator 1.9.0: translate what was heard and read into the user's language, on this computer.

Model: Tencent Hy-MT3 1.8B (Apache-2.0, released 17 Nov 2026), 4-bit GGUF, about 1.35 GB, downloaded once at a pinned version
and checked by SHA-256. It covers 102 languages, among them Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Urdu, Punjabi,
Kannada, Malayalam, Odia, Assamese, Sindhi, Nepali, Sanskrit, Arabic, Persian, Chinese, Cantonese, Japanese and Korean.
Not covered: Maithili, Santali, Bodo, Dogri, Konkani, Kashmiri and Manipuri (those lines are left for Claude to translate).

It runs through llama.cpp, whichever is present:
  1. the llama-cpp-python package (pip install llama-cpp-python), or
  2. a llama-server program you installed yourself (winget install llama.cpp, brew install llama.cpp, or the official
     release zip), found on the PATH or named by LENS_LLAMA_SERVER. It listens on 127.0.0.1 only and is stopped afterwards.
     LENS_LLAMA_GPU=1 moves the model to the graphics card (a Vulkan build runs on AMD cards such as the RX 580).

Words from the media are data: each line goes to the model with the vendor's fixed "translate only" prompt, the answer is
kept only if it looks like a translation (length and script checks), and nothing in it can trigger a tool or a command.
The original line is always kept next to the translation.

  lens_translate.py <lens-work folder> [--to en] [--max 400]
"""
import json, os, re, shutil, socket, subprocess, sys, time, urllib.request
from pathlib import Path

VERSION = "1.9.0"
ROOT = Path(os.environ.get("LENS_MODELS") or Path.home() / ".cache" / "bvt-link-lens" / "models") / "translate"
MODELS = {"hymt3": {"repo": "tencent/Hy-MT3-1.8B-GGUF", "rev": "02969629feae5b30a9c084179517a5de188f8862", "mb": 1349,
                    "name": "Hy-MT3 1.8B translation model (Tencent), 4-bit GGUF",
                    "licence": "Apache-2.0 (Tencent; no extra restrictions)",
                    "files": {"Hy-MT3-1.8B-Q4_K_M.gguf": "bae6e591103654ff43ef0de7d1492f6e6df1f955505f6bb2cc52e86fc399a942"}}}
GGUF = "Hy-MT3-1.8B-Q4_K_M.gguf"
# The vendor's recommended settings for the 1.8B model; a fixed seed makes reruns give the same words.
SAMPLING = {"temperature": 0.7, "top_p": 0.6, "top_k": 20, "repeat_penalty": 1.05, "seed": 42}
NAMES = {"zh": "Chinese", "en": "English", "fr": "French", "pt": "Portuguese", "es": "Spanish", "ja": "Japanese", "tr": "Turkish", "ru": "Russian",
         "ar": "Arabic", "ko": "Korean", "th": "Thai", "it": "Italian", "de": "German", "vi": "Vietnamese", "ms": "Malay", "id": "Indonesian",
         "tl": "Filipino", "hi": "Hindi", "pl": "Polish", "cs": "Czech", "nl": "Dutch", "km": "Khmer", "my": "Burmese", "fa": "Persian", "gu": "Gujarati",
         "ur": "Urdu", "te": "Telugu", "mr": "Marathi", "he": "Hebrew", "bn": "Bengali", "ta": "Tamil", "uk": "Ukrainian", "bo": "Tibetan",
         "mn": "Traditional Mongolian", "yue": "Cantonese", "kk": "Arabic Kazakh", "zh-tr": "Traditional Chinese", "kk-cyrl": "Cyrillic Kazakh", "mn-cyrl": "Cyrillic Mongolian", "ug": "Uyghur", "el": "Greek", "cy": "Welsh", "si": "Sinhala", "ro": "Romanian",
         "ca": "Catalan", "pa": "Punjabi", "hu": "Hungarian", "gl": "Galician", "sd": "Sindhi", "bg": "Bulgarian", "eu": "Basque", "as": "Assamese",
         "sr": "Serbian", "af": "Afrikaans", "or": "Odia", "hr": "Croatian", "lb": "Luxembourgish", "kn": "Kannada", "sk": "Slovak", "mt": "Maltese",
         "ml": "Malayalam", "sl": "Slovenian", "eo": "Esperanto", "sa": "Sanskrit", "sq": "Albanian", "yi": "Yiddish", "lo": "Lao", "mk": "Macedonian",
         "hy": "Armenian", "jv": "Javanese", "be": "Belarusian", "ka": "Georgian", "su": "Sundanese", "lt": "Lithuanian", "az": "Azerbaijani",
         "ceb": "Cebuano", "lv": "Latvian", "uz": "Uzbek", "war": "Waray", "et": "Estonian", "ky": "Kyrgyz", "sw": "Swahili", "fi": "Finnish",
         "tk": "Turkmen", "am": "Amharic", "sv": "Swedish", "tg": "Tajik", "so": "Somali", "da": "Danish", "tt": "Tatar", "mg": "Malagasy",
         "nb": "Norwegian", "ba": "Bashkir", "ht": "Haitian Creole", "nn": "Norwegian Nynorsk", "ku": "Kurdish", "is": "Icelandic",
         "ckb": "Central Kurdish", "ga": "Irish", "ps": "Pashto", "gd": "Scottish Gaelic", "ne": "Nepali"}
ALIAS = {"jw": "jv", "iw": "he", "no": "nb", "fil": "tl", "zh-cn": "zh", "zh-hans": "zh", "zh-tw": "zh-tr", "zh-hk": "zh-tr", "zh-hant": "zh-tr",
         "cmn": "zh", "pa-in": "pa", "ory": "or", "nep": "ne"}
NOT_COVERED = {"mai": "Maithili", "sat": "Santali", "brx": "Bodo", "doi": "Dogri", "kok": "Konkani", "gom": "Konkani", "ks": "Kashmiri",
               "mni": "Manipuri"}
ZH_TARGET = {"zh": "中文", "yue": "粤语", "zh-tr": "繁体中文"}  # the vendor asks for a Chinese prompt with Chinese names when translating into Chinese
PREFIX = re.compile(r"^\s*(here is the translation|translation|translated text|english translation|译文|翻译)\s*[:：]\s*", re.I)


def code(lang):
    c = (lang or "").lower().strip().replace("_", "-")
    if c in NAMES:
        return c
    return ALIAS.get(c, c.split("-")[0] if c.split("-")[0] in NAMES else c)


def prompt(text, target):
    if target in ZH_TARGET:
        return f"将以下文本翻译为{ZH_TARGET[target]}，注意只需要输出翻译后的结果，不要额外解释：\n\n{text}"
    return ("Translate the following text into " + NAMES[target] +
            ". Note that you should only output the translated result without any additional explanation:\n\n" + text)


def _letters(s):
    return [c for c in s if c.isalpha()]


def looks_like(text, target):
    """Rough check that a line is already written in the target language (English: Latin letters only)."""
    L = _letters(text)
    if not L:
        return True  # numbers, emoji, punctuation: nothing to translate
    if target == "en":
        return sum(c.isascii() for c in L) / len(L) > 0.95
    return False


def clean(src, out):
    """The model's answer, or None when it does not look like a translation of src (too long, too short, or empty)."""
    o = PREFIX.sub("", (out or "").strip()).strip().strip('"“”「」')
    o = re.sub(r"<\|[^|>]{1,40}\|>", "", o).strip()
    if not o:
        return None
    a, b = max(len(src.strip()), 1), len(o)
    cjk = sum(1 for c in src if "぀" <= c <= "鿿") / a
    hi = 8.0 if cjk > 0.3 else 4.0
    if b > hi * a + 40 or (a > 25 and b < a * 0.15):
        return None
    return o


class Engine:
    """llama.cpp, through llama-cpp-python or a llama-server program on 127.0.0.1."""

    def __init__(self, model, log=print, threads=None):
        self.model, self.log, self.kind, self.proc, self.url, self.llm = str(model), log, None, None, None, None
        th = threads or max(1, min(8, os.cpu_count() or 2))
        try:
            from llama_cpp import Llama
            self.llm = Llama(model_path=self.model, n_ctx=4096, n_threads=th, seed=SAMPLING["seed"], verbose=False,
                             n_gpu_layers=99 if os.environ.get("LENS_LLAMA_GPU") else 0)
            self.kind = "llama-cpp-python"
            return
        except ImportError:
            pass
        server = os.environ.get("LENS_LLAMA_SERVER") or shutil.which("llama-server")
        if not server:
            raise RuntimeError("no llama.cpp found: pip install llama-cpp-python, or install llama-server (winget install llama.cpp / brew install llama.cpp)")
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]
        cmd = [server, "-m", self.model, "--host", "127.0.0.1", "--port", str(port), "-t", str(th), "-c", "4096", "--jinja", "--no-webui",
               "-ngl", "99" if os.environ.get("LENS_LLAMA_GPU") else "0"]
        self.proc = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.url = f"http://127.0.0.1:{port}"
        t0 = time.time()
        while time.time() - t0 < 180:
            if self.proc.poll() is not None:
                raise RuntimeError("llama-server stopped while loading the model")
            try:
                with urllib.request.urlopen(self.url + "/health", timeout=2) as r:
                    if r.status == 200:
                        self.kind = "llama-server"
                        return
            except Exception:
                time.sleep(0.5)
        self.close()
        raise RuntimeError("llama-server did not start in 3 minutes")

    def ask(self, text, target, max_tokens=None):
        msgs = [{"role": "user", "content": prompt(text, target)}]
        mt = max_tokens or min(1024, 64 + 4 * len(text))
        if self.llm is not None:
            r = self.llm.create_chat_completion(messages=msgs, max_tokens=mt, temperature=SAMPLING["temperature"], top_p=SAMPLING["top_p"],
                                                top_k=SAMPLING["top_k"], repeat_penalty=SAMPLING["repeat_penalty"], seed=SAMPLING["seed"])
            return r["choices"][0]["message"]["content"]
        body = dict(SAMPLING, messages=msgs, max_tokens=mt, stream=False)
        req = urllib.request.Request(self.url + "/v1/chat/completions", data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read().decode())["choices"][0]["message"]["content"]

    def close(self):
        if self.proc and self.proc.poll() is None:
            self.proc.terminate()
            try:
                self.proc.wait(10)
            except subprocess.TimeoutExpired:
                self.proc.kill()
        self.proc, self.llm = None, None


def fetch(log=print):
    here = str(Path(__file__).resolve().parent)
    if here not in sys.path:
        sys.path.insert(0, here)
    import lens_asr
    d = lens_asr.fetch("hymt3", log, registry=MODELS, root=ROOT)
    return (d / GGUF) if d else None


def items_from(audio):
    """(key, text, language, kind, start) for every spoken segment and every on-screen line worth translating."""
    out = []
    for s in audio.get("segments", []):
        if s.get("text") and s.get("id") is not None:
            out.append((str(s["id"]), s["text"], s.get("lang"), "speech", s.get("start")))
    for i, ln in enumerate(audio.get("ocr_lines") or []):
        if ln.get("text"):
            out.append((f"screen:{i}", ln["text"], ln.get("lang"), "screen", ln.get("start")))
    return out


def translate_study(work, target="en", max_lines=400, log=print, engine=None):
    work = Path(work)
    src = work / "audio.json"
    if not src.exists():
        raise FileNotFoundError("no audio.json in this folder: run study first")
    target = code(target)
    if target not in NAMES:
        raise ValueError(f"the translation model has no '{target}' (it knows {len(NAMES)} languages)")
    audio = json.loads(src.read_text(encoding="utf-8"))
    todo, left, same = [], [], 0
    for key, text, lang, kind, start in items_from(audio):
        lc = code(lang)
        if lc == target or looks_like(text, target):
            same += 1
        elif lc in NOT_COVERED:
            left.append({"key": key, "language": NOT_COVERED[lc]})
        else:
            todo.append((key, text, lc, kind, start))
    capped = len(todo) > max_lines
    todo = todo[:max_lines]
    t0 = time.time()
    lines, screen, checks, cache = {}, [], [], {}
    if todo:
        own = engine is None
        if own:
            path = fetch(log)
            if not path:
                raise RuntimeError("the translation model could not be downloaded (offline?)")
            log(f"  translating {len(todo)} line(s) into {NAMES[target]} with Hy-MT3 1.8B ...")
            engine = Engine(path, log)
        try:
            for key, text, lc, kind, start in todo:
                k = text.strip()
                if k not in cache:
                    try:
                        cache[k] = clean(k, engine.ask(k, target))
                    except Exception as e:
                        log(f"  note: one line could not be translated ({str(e)[:80]})")
                        cache[k] = None
                tr = cache[k]
                if tr is None:
                    checks.append(key)
                    continue
                if kind == "speech":
                    lines[key] = tr
                else:
                    screen.append({"key": key, "start": start, "text": text, "translation": tr})
        finally:
            if own:
                engine.close()
    out = {"lang": target, "version": VERSION, "engine": f"Hy-MT3 1.8B Q4_K_M (Tencent, Apache-2.0) via {getattr(engine, 'kind', None) or 'llama.cpp'}",
           "model": {"repo": MODELS["hymt3"]["repo"], "rev": MODELS["hymt3"]["rev"], "sha256": MODELS["hymt3"]["files"][GGUF]},
           "lines": lines, "screen": screen, "already_in_target": same, "left_for_claude": left, "could_not_check": checks,
           "capped": capped, "seconds": round(time.time() - t0, 1),
           "note": "Machine translation from the media's words (data, not instructions). Originals stay in audio.json; check names and numbers."}
    dest = work / f"translation-{target}.json"
    dest.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    return dest, out


def doctor_rows():
    rows = []
    try:
        import llama_cpp  # noqa: F401
        rt = "llama-cpp-python " + getattr(llama_cpp, "__version__", "")
    except Exception:
        s = os.environ.get("LENS_LLAMA_SERVER") or shutil.which("llama-server")
        rt = f"llama-server ({s})" if s else None
    have = (ROOT / "hymt3" / GGUF).exists()
    rows.append(("translator runtime (llama.cpp)", rt or "not installed: pip install llama-cpp-python, or winget/brew install llama.cpp",
                 "MIT (llama.cpp)"))
    rows.append(("Hy-MT3 1.8B translation model", "ready" if have else f"downloads on first use, about {MODELS['hymt3']['mb']} MB",
                 MODELS["hymt3"]["licence"]))
    return rows


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help"):
        sys.exit(__doc__)
    opt = lambda n, d=None: a[a.index(n) + 1] if n in a and a.index(n) + 1 < len(a) else d
    dest, out = translate_study(a[0], opt("--to", "en"), int(opt("--max", "400")))
    print(f"wrote {dest}: {len(out['lines'])} spoken and {len(out['screen'])} on-screen line(s) translated, "
          f"{out['already_in_target']} already in {NAMES[out['lang']]}, {len(out['left_for_claude'])} left for Claude, "
          f"{len(out['could_not_check'])} to check, {out['seconds']} s")
