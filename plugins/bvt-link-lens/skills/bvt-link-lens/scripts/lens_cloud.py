#!/usr/bin/env python3
"""BVT Link Lens cloud speech engines 1.5.0: optional, with YOUR OWN keys, off unless you switch them on.

The local engines stay the default. A cloud engine is used only when all three are true:
  1. you switched cloud on (--cloud auto|groq|sarvam|elevenlabs, or LENS_CLOUD=auto),
  2. the provider's key is set in an environment variable on your machine (never typed into a chat),
  3. the file is not marked private (--private or LENS_PRIVATE=1 keeps everything on your machine).

  Groq        GROQ_API_KEY        Whisper large-v3-turbo on fast hardware, about $0.04 per hour of audio
  Sarvam      SARVAM_API_KEY      Saaras v4: 22 Indian languages and English, code-mixed speech (Hinglish, Tanglish), about Rs 30 per hour
  ElevenLabs  ELEVENLABS_API_KEY  Scribe v2: 90+ languages, strongest on Arabic dialects, about $0.22 per hour

With --cloud auto: Indian languages go to Sarvam, Arabic to ElevenLabs, other Whisper languages to Groq; Chinese and
African languages stay on the local engines, which hear them as well or better. Each part of the report says which engine
heard it. The cost is estimated before anything is sent, and a run that would cost more than LENS_CLOUD_MAX_USD
(default 1.00) is not sent. Features that would break Link Lens's rules are switched off: speaker identification,
speaker libraries and roles, emotion, sentiment, age or gender. Keys are never printed, logged or written to files.
"""
import io, json, math, os, re, subprocess, time, urllib.error, urllib.request, uuid

SR = 16000
USD_PER_INR = 1 / 84.0
PROVIDERS = {
    "groq": {"name": "Groq Whisper large-v3-turbo", "env": "GROQ_API_KEY", "usd_per_hour": 0.04, "min_s": 10.0, "max_s": 600.0,
             "url": "https://api.groq.com/openai/v1/audio/transcriptions", "model": "whisper-large-v3-turbo",
             "label": "cloud-groq-whisper-large-v3-turbo", "terms": "https://groq.com/terms-of-use"},
    "sarvam": {"name": "Sarvam Saaras v4", "env": "SARVAM_API_KEY", "usd_per_hour": 30 * USD_PER_INR, "min_s": 0.0, "max_s": 28.0,
               "url": "https://api.sarvam.ai/speech-to-text", "model": "saaras:v4", "label": "cloud-sarvam-saaras-v4",
               "terms": "https://www.sarvam.ai/terms-of-service"},
    "elevenlabs": {"name": "ElevenLabs Scribe v2", "env": "ELEVENLABS_API_KEY", "usd_per_hour": 0.22, "min_s": 0.0, "max_s": 600.0,
                   "url": "https://api.elevenlabs.io/v1/speech-to-text", "model": "scribe_v2", "label": "cloud-elevenlabs-scribe-v2",
                   "terms": "https://elevenlabs.io/terms-of-use"},
}
SARVAM_LANGS = {"hi", "bn", "ta", "te", "kn", "ml", "mr", "gu", "pa", "or", "en", "as", "ur", "ne", "sa", "ks", "sd", "kok", "mai", "doi", "brx", "mni", "sat"}
INDIC = SARVAM_LANGS - {"en"}
KEEP_LOCAL = {"zh", "yue", "yo", "ha", "ig", "zu", "xh", "sw", "am", "so", "sn", "ln", "mg", "wo", "rw", "ny", "om", "ti", "lg", "tw", "ee", "ff",
              "st", "tn", "ts", "nso", "ki", "luo"}
KEYLIKE = re.compile(r"(gsk_[A-Za-z0-9]{16,}|sk-[A-Za-z0-9_\-]{16,}|sk_[A-Za-z0-9]{16,}|xi-[A-Za-z0-9]{16,}|[A-Fa-f0-9]{32,}|[A-Za-z0-9+/=_\-]{40,})")


def redact(text):
    """Anything that looks like a key or token becomes [hidden]."""
    return KEYLIKE.sub("[hidden]", str(text))


def mode(arg=None):
    """off, auto, or a provider name. --private and LENS_PRIVATE=1 always mean off."""
    if os.environ.get("LENS_PRIVATE") == "1":
        return "off"
    m = (arg or os.environ.get("LENS_CLOUD") or "off").strip().lower()
    return m if m in ("auto", *PROVIDERS) else "off"


def has_key(p):
    return bool(os.environ.get(PROVIDERS[p]["env"], "").strip())


def status():
    """For doctor: which providers have a key (yes/no only, never the key)."""
    return {p: has_key(p) for p in PROVIDERS}


def choose(lang, m, code_mix=False):
    """Which provider hears this language, or None (stay local)."""
    if m == "off":
        return None
    if m in PROVIDERS:
        return m if has_key(m) else None
    if lang in KEEP_LOCAL:
        return None
    if lang in INDIC and has_key("sarvam"):
        return "sarvam"
    if lang == "ar" and has_key("elevenlabs"):
        return "elevenlabs"
    if lang not in INDIC and lang != "ar" and has_key("groq"):
        return "groq"
    return None


def estimate(p, seconds, requests=1):
    m = PROVIDERS[p]
    billed = max(seconds, m["min_s"] * requests)
    return round(billed / 3600 * m["usd_per_hour"], 4)


def max_usd():
    try:
        return float(os.environ.get("LENS_CLOUD_MAX_USD", "1.00"))
    except ValueError:
        return 1.0


def flac(x):
    """16 kHz mono float samples -> FLAC bytes (small enough for every provider's upload limit)."""
    import numpy as np
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "flac", "-f", "flac", "-"],
                       input=np.ascontiguousarray(x, dtype=np.float32).tobytes(), capture_output=True, timeout=300)
    if p.returncode != 0 or not p.stdout:
        raise RuntimeError("could not pack the audio")
    return p.stdout


def _multipart(fields, audio, filename="audio.flac"):
    b = uuid.uuid4().hex
    out = io.BytesIO()
    for k, v in fields:
        out.write(f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode())
    out.write(f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{filename}\"\r\nContent-Type: audio/flac\r\n\r\n".encode())
    out.write(audio)
    out.write(f"\r\n--{b}--\r\n".encode())
    return out.getvalue(), f"multipart/form-data; boundary={b}"


def _post(url, headers, fields, audio, timeout=300):
    body, ctype = _multipart(fields, audio)
    req = urllib.request.Request(url, data=body, method="POST", headers=dict(headers, **{"Content-Type": ctype, "User-Agent": "LinkLens/1.5"}))
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and attempt < 2:
                time.sleep(2 + 3 * attempt)
                continue
            msg = e.read()[:300].decode("utf-8", "replace")
            raise RuntimeError(redact(f"{e.code} {msg}")) from None
        except urllib.error.URLError as e:
            raise RuntimeError(redact(f"could not reach the provider ({e.reason})")) from None


def _words_to_segments(words, lang, label, pause=0.6, most=40):
    out, cur = [], []
    for w in words:
        if cur and (w["s"] - cur[-1]["e"] >= pause or len(cur) >= most or cur[-1]["w"].rstrip().endswith((".", "?", "!", "।", "؟", "。"))):
            out.append(cur)
            cur = []
        cur.append(w)
    if cur:
        out.append(cur)
    segs = []
    for ws in out:
        text = " ".join(w["w"].strip() for w in ws).strip()
        ps = [w["p"] for w in ws if w.get("p") is not None]
        lp = sum(math.log(max(p, 1e-6)) for p in ps) / len(ps) if ps else -0.3
        segs.append({"start": ws[0]["s"], "end": ws[-1]["e"], "text": text, "lang": lang, "avg_logprob": round(lp, 2), "no_speech_prob": 0.0,
                     "compression_ratio": 1.0, "words": ws, "scored": bool(ps), "engine": label})
    return segs


def _groq(x, a, b, lang, key):
    m = PROVIDERS["groq"]
    fields = [("model", m["model"]), ("response_format", "verbose_json"), ("temperature", "0"),
              ("timestamp_granularities[]", "segment"), ("timestamp_granularities[]", "word")]
    if lang:
        fields.append(("language", lang))
    j = _post(m["url"], {"Authorization": f"Bearer {key}"}, fields, flac(x[int(a * SR):int(b * SR)]))
    words = [{"s": round(a + w["start"], 2), "e": round(a + w["end"], 2), "w": " " + w["word"].strip(), "p": None} for w in j.get("words") or []]
    segs = []
    for s in j.get("segments") or []:
        st, en = round(a + s["start"], 2), round(a + s["end"], 2)
        segs.append({"start": st, "end": en, "text": s["text"].strip(), "lang": j.get("language") and lang or lang,
                     "avg_logprob": round(s.get("avg_logprob", -0.3), 2), "no_speech_prob": round(s.get("no_speech_prob", 0.0), 3),
                     "compression_ratio": round(s.get("compression_ratio", 1.0), 2), "words": [w for w in words if st - 0.05 <= w["s"] < en + 0.05],
                     "scored": True, "engine": m["label"]})
    return segs


def _sarvam(x, a, b, lang, key, code_mix=False):
    m = PROVIDERS["sarvam"]
    code = "od-IN" if lang == "or" else f"{lang}-IN" if lang in SARVAM_LANGS else "unknown"
    fields = [("model", m["model"]), ("mode", "codemix" if code_mix else "transcribe"), ("language_code", code), ("timestamp_granularity", "word")]
    j = _post(m["url"], {"api-subscription-key": key}, fields, flac(x[int(a * SR):int(b * SR)]))
    words = [{"s": round(a + w["start"], 2), "e": round(a + w["end"], 2), "w": " " + w["text"].strip(), "p": None} for w in j.get("words") or []]
    got = (j.get("language_code") or "").split("-")[0] or lang
    got = "or" if got == "od" else got
    if not words and j.get("transcript"):
        return [{"start": a, "end": b, "text": j["transcript"].strip(), "lang": got, "avg_logprob": -0.3, "no_speech_prob": 0.0,
                 "compression_ratio": 1.0, "words": [], "scored": False, "engine": m["label"]}]
    return _words_to_segments(words, got, m["label"])


def _elevenlabs(x, a, b, lang, key):
    m = PROVIDERS["elevenlabs"]
    fields = [("model_id", m["model"]), ("timestamps_granularity", "word"), ("tag_audio_events", "false"), ("diarize", "false"),
              ("use_speaker_library", "false"), ("detect_speaker_roles", "false")]
    if lang:
        fields.append(("language_code", lang))
    j = _post(m["url"] + "?enable_logging=true", {"xi-api-key": key}, fields, flac(x[int(a * SR):int(b * SR)]))
    words = []
    for w in j.get("words") or []:
        if w.get("type") != "word":
            continue
        lp = w.get("logprob")
        words.append({"s": round(a + w["start"], 2), "e": round(a + w["end"], 2), "w": " " + w["text"].strip(),
                      "p": round(math.exp(lp), 3) if isinstance(lp, (int, float)) else None})
    got = (j.get("language_code") or lang or "")[:3]
    got = {"ara": "ar", "eng": "en", "hin": "hi", "urd": "ur"}.get(got, got[:2] if len(got) == 3 and got[:2] == lang else got)
    return _words_to_segments(words, got or lang, m["label"])


CALL = {"groq": _groq, "sarvam": _sarvam, "elevenlabs": _elevenlabs}


def pieces(spans, max_s):
    """Group speech spans into upload pieces no longer than the provider allows."""
    out = []
    for a, b in spans:
        while b - a > max_s:
            out.append((a, a + max_s))
            a += max_s
        if out and b - out[-1][0] <= max_s and a - out[-1][1] <= 1.5:
            out[-1] = (out[-1][0], b)
        else:
            out.append((a, b))
    return [(round(a, 2), round(b, 2)) for a, b in out if b - a >= 0.3]


def transcribe(p, x, spans, lang, log=print, code_mix=False):
    """Send these speech spans to provider p. Returns Whisper-like segments, or raises (the caller falls back to local)."""
    key = os.environ.get(PROVIDERS[p]["env"], "").strip()
    if not key:
        raise RuntimeError(f"{PROVIDERS[p]['env']} is not set")
    segs = []
    for a, b in pieces(spans, PROVIDERS[p]["max_s"]):
        a2, b2 = max(0.0, a - 0.2), min(len(x) / SR, b + 0.2)
        got = CALL[p](x, a2, b2, lang, key, code_mix) if p == "sarvam" else CALL[p](x, a2, b2, lang, key)
        segs += got
    return segs


def plan(by_provider):
    """by_provider: {provider: seconds}. Returns (allowed, lines for the log, total estimate in USD)."""
    tot, lines = 0.0, []
    for p, sec in by_provider.items():
        n = max(1, len(pieces([(0, sec)], PROVIDERS[p]["max_s"])))
        usd = estimate(p, sec, n)
        tot += usd
        lines.append(f"cloud: {sec:.0f} s of speech to {PROVIDERS[p]['name']} (about ${usd:.4f})")
    return tot <= max_usd(), lines, round(tot, 4)
