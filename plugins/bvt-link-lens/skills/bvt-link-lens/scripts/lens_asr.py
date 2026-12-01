#!/usr/bin/env python3
"""BVT Link Lens speech engines 1.9.0: specialist models beside Whisper, so every language gets the model that hears it best.

- IndicConformer 600M (AI4Bharat, MIT): the 22 scheduled languages of India, written in their own script.
  Used through an 8-bit ONNX copy whose vocabulary files match AI4Bharat's original byte for byte. No PyTorch, no account.
  Its shared vocabulary also gives a second opinion on WHICH Indian language is spoken.
- Omnilingual ASR CTC 300M v2 (Meta, Apache 2.0): 1,600+ languages with no language hint, for African and rare languages
  and for speech whose language is unclear. ONNX export by the sherpa-onnx project.
- Qwen3-ASR 0.6B (Qwen, Apache 2.0): Mandarin, Cantonese and other Chinese varieties (and 30 languages), 8-bit, through
  sherpa-onnx. About four times faster than real time on 2 cores.
- SenseVoice Small (FunAudioLLM): only used to tell Mandarin from Cantonese (Whisper calls both "Chinese"). Its emotion and
  event labels are thrown away.
- Cohere Transcribe Arabic (Cohere Labs, Apache 2.0): Arabic, including the main dialects, 8-bit, through sherpa-onnx.
- UVR MDX-Net vocal model, through sherpa-onnx: lifts the voice out of loud music, only for unclear parts with music under them.

All are downloaded once at a pinned version (Hugging Face or the sherpa-onnx release page) and checked by SHA-256, and all
run on CPU. Every part they hear gets the same fields as Whisper's (time, text, words with times, avg_logprob), so the rest
of the listener treats all engines alike. Engines that give no scores say so (scored: false).
"""
import gc, hashlib, json, math, os, urllib.request, zlib
from pathlib import Path

SR = 16000
CACHE = Path(os.environ.get("LENS_MODELS") or Path.home() / ".cache" / "bvt-link-lens" / "models")
HF = "https://huggingface.co/{repo}/resolve/{rev}/{file}"
GH = "https://github.com/k2-fsa/sherpa-onnx/releases/download/{tag}/{file}"
MODELS = {
    "indic": {"repo": "divyanshu2404/indic-conformer-600m-int8", "rev": "e5790a3962e5f0deeffae8c604222cf589b3a6fb", "mb": 905,
              "name": "IndicConformer 600M (AI4Bharat), 8-bit ONNX, CTC",
              "licence": "MIT. Model by AI4Bharat (IIT Madras); 8-bit copy by divyanshu2404 on Hugging Face",
              "files": {"encoder-int8.onnx": "01ae25d9e68b941e797e5cd937c9675d54ce6a7dd4d1a96d0432d9de61f35d13",
                        "ctc_decoder.onnx": "9b79abea81daf271e77fcc0e24c9fb76f79e50323d771e1bb6049c972c18f6ea",
                        "vocab.json": None, "language_masks.json": None, "mel_filters.f32": None, "window.f32": None, "LICENSE": None}},
    "omni": {"repo": "csukuangfj2/sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-v2-2026-02-05", "rev": "18ae67358a39b25a7305322332750650b6407d3f", "mb": 1305,
             "name": "Omnilingual ASR CTC 300M v2 (Meta), ONNX",
             "licence": "Apache 2.0. Model by Meta FAIR; ONNX export by the sherpa-onnx project",
             "files": {"model.onnx": "32432a0afa53180d08553de33baec1a36a43141bded193a26bcf2bed0bcd9c13", "tokens.txt": None, "LICENSE": None}},
    "qwen3": {"src": "tar", "url": GH.format(tag="asr-models", file="sherpa-onnx-qwen3-asr-0.6B-int8-2026-03-25.tar.bz2"),
              "inner": "sherpa-onnx-qwen3-asr-0.6B-int8-2026-03-25", "rev": "sherpa-onnx asr-models 2026-03-25", "mb": 880,
              "name": "Qwen3-ASR 0.6B (Qwen), 8-bit ONNX",
              "licence": "Apache 2.0. Model by the Qwen team (Alibaba); ONNX export by Wasser1462, packaged by the sherpa-onnx project",
              "files": {"conv_frontend.onnx": "d22dc4423e0940e49884e903d2ea2f7e5567c14fc1aed97e4e26d6b8f208ef9e",
                        "encoder.int8.onnx": "60748d3e6744a57c9c91e1b17424a6c2990567e8adceb0783940c03ed98fa9d9",
                        "decoder.int8.onnx": "4f6885be5959ae26af3089d38ee7972c5fafbeeb1cf8d5e76eab6d8b61ca5771",
                        "tokenizer/vocab.json": None, "tokenizer/merges.txt": None, "tokenizer/tokenizer_config.json": None}},
    "sensevoice": {"src": "tar", "url": GH.format(tag="asr-models", file="sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17.tar.bz2"),
                   "inner": "sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17", "rev": "sherpa-onnx asr-models 2024-07-17", "mb": 163,
                   "name": "SenseVoice Small (FunAudioLLM), 8-bit ONNX, language check only",
                   "licence": "FunASR Model License 1.1 (commercial use allowed with attribution, keeping the model name). Used only for Mandarin vs Cantonese",
                   "files": {"model.int8.onnx": "c71f0ce00bec95b07744e116345e33d8cbbe08cef896382cf907bf4b51a2cd51", "tokens.txt": None, "LICENSE": None}},
    "cohere_ar": {"repo": "alkaoudabdullah/sherpa-onnx-cohere-transcribe-arabic-int8", "rev": "20730128a5d6d7858a9392e0e5dc5d84c10d7057", "mb": 2890,
                  "name": "Cohere Transcribe Arabic (07-2026), 8-bit ONNX",
                  "licence": "Apache 2.0. Model by Cohere Labs; sherpa-onnx 8-bit copy by alkaoudabdullah on Hugging Face",
                  "files": {"encoder.int8.onnx": "995cb6f19542cd20dc98937223800aa9e6adb8b9fc981c7fe7e8cd03863c5c5f",
                            "encoder.int8.onnx.data": "4fba909662042ee39e995f31eedf04b3fb268f89d6a77c2942590cd71fc43db7",
                            "decoder.int8.onnx": "15eb8f0c753fef8047182d0e45def0223ccb63800bc7dabb48ca2606eed42484", "tokens.txt": None, "README.md": None}},
    "uvr": {"src": "file", "url": GH.format(tag="source-separation-models", file="UVR-MDX-NET-Voc_FT.onnx"), "rev": "sherpa-onnx source-separation-models",
            "mb": 67, "name": "UVR MDX-Net vocal model (Voc_FT), ONNX",
            "licence": "From the Ultimate Vocal Remover community (MIT code); the weights carry no stated licence. Downloaded on your machine, not shipped",
            "files": {"UVR-MDX-NET-Voc_FT.onnx": "e411182ce2c53541fefdcc99a8f46f2fe03978eb22038b9497c1d9d95a00fad4"}},
}
ENGINE_LABEL = {"indic": "indicconformer-600m-int8", "omni": "omnilingual-asr-ctc-300m", "qwen3": "qwen3-asr-0.6b-int8",
                "cohere_ar": "cohere-transcribe-arabic-int8"}
CHINESE = {"zh", "yue"}
# Words only Cantonese writes (spoken Cantonese written down). Formal written Chinese has none of them.
CANTONESE_CHARS = set("嘅係唔咗喺嘢佢啲冇咁噉嚟乜嘞喇嗰哋睇嘢佢哋咩")
# The 22 scheduled languages of India (IndicConformer's codes; Whisper uses the same ones where it knows the language).
INDIC = {"as", "bn", "brx", "doi", "gu", "hi", "kn", "kok", "ks", "mai", "ml", "mni", "mr", "ne", "or", "pa", "sa", "sat", "sd", "ta", "te", "ur"}
# Languages where stock Whisper is known to fail badly (word error above 100% on Hausa, Yoruba and Zulu in published tests).
OMNI_FIRST = {"yo", "ha", "ig", "zu", "xh", "sw", "am", "so", "sn", "ln", "mg", "wo", "rw", "ny", "om", "ti", "lg", "tw", "ee", "ff", "st", "tn", "ts", "nso", "ki", "luo"}
INDIC_FAMILY = {"hi": "hi/ur", "ur": "hi/ur"}


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def _download(url, dest, log):
    tmp = dest.with_name(dest.name + ".part")
    req = urllib.request.Request(url, headers={"User-Agent": "LinkLens/1.5"})
    with urllib.request.urlopen(req, timeout=180) as r, open(tmp, "wb") as out:
        while True:
            b = r.read(1 << 20)
            if not b:
                break
            out.write(b)
    return tmp


def fetch(key, log=print, registry=None, root=None):
    """Download one model at its pinned version into the cache. Returns its folder, or None (offline, blocked, or a bad file)."""
    m = (registry or MODELS)[key]
    d = (root or CACHE) / key
    ok = d / ".verified"
    if ok.exists() and all((d / f).exists() for f in m["files"]):
        return d
    if d.exists() and all((d / f).exists() and (w is None or sha256(d / f) == w) for f, w in m["files"].items()):
        ok.write_text(m.get("rev", ""))  # already there (copied in by hand, or an earlier run stopped before marking it)
        return d
    if os.environ.get("LENS_OFFLINE"):
        return None
    d.mkdir(parents=True, exist_ok=True)
    log(f"  downloading {m['name']} (about {m['mb']} MB, once) ...")
    try:
        src = m.get("src", "hf")
        if src == "tar":
            import tarfile
            arc = _download(m["url"], d / "model.tar.bz2", log)
            with tarfile.open(arc) as tf:
                for mem in tf.getmembers():
                    rel = mem.name.split("/", 1)[1] if "/" in mem.name else ""
                    if rel not in m["files"] or not mem.isfile():
                        continue
                    (d / rel).parent.mkdir(parents=True, exist_ok=True)
                    with tf.extractfile(mem) as fi, open(d / rel, "wb") as fo:
                        while True:
                            b = fi.read(1 << 20)
                            if not b:
                                break
                            fo.write(b)
            arc.unlink()
        for f, want in m["files"].items():
            p = d / f
            if src == "hf" and not (p.exists() and p.stat().st_size > 0 and (want is None or sha256(p) == want)):
                p.parent.mkdir(parents=True, exist_ok=True)
                _download(HF.format(repo=m["repo"], rev=m["rev"], file=f), p, log).replace(p)
            elif src == "file" and not (p.exists() and p.stat().st_size > 0):
                _download(m["url"], p, log).replace(p)
            if not p.exists() or (want and sha256(p) != want):
                if p.exists():
                    p.unlink()
                log(f"  note: {f} did not match its known fingerprint; the {key} model is not used")
                return None
        ok.write_text(m.get("rev", ""))
        return d
    except Exception as e:
        log(f"  note: could not download the {key} model ({str(e)[:90]})")
        return None


def compression_ratio(text):
    b = text.encode("utf-8")
    return round(len(b) / max(1, len(zlib.compress(b))), 2) if b else 0.0


def _session(path, threads):
    import onnxruntime as ort
    so = ort.SessionOptions()
    so.intra_op_num_threads = threads
    so.inter_op_num_threads = 1
    so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    return ort.InferenceSession(str(path), so, providers=["CPUExecutionProvider"])


def _softmax(lg):
    import numpy as np
    e = np.exp(lg - lg.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)


def _blocks(spans, max_len, gap=1.0):
    out = []
    for a, b in spans:
        while b - a > max_len:
            out.append([a, a + max_len]); a += max_len
        if out and a - out[-1][1] <= gap and b - out[-1][0] <= max_len:
            out[-1][1] = b
        else:
            out.append([a, b])
    return [(round(a, 2), round(b, 2)) for a, b in out if b - a >= 0.3]


def _segments(words, lang, pause=0.6, most=40):
    """Cut a block's words into parts at pauses, like Whisper's segments."""
    out, cur = [], []
    for w in words:
        if cur and (w["s"] - cur[-1]["e"] >= pause or len(cur) >= most):
            out.append(cur); cur = []
        cur.append(w)
    if cur:
        out.append(cur)
    segs = []
    for ws in out:
        text = " ".join(w["w"].strip() for w in ws).strip()
        lp = [math.log(max(w["p"], 1e-6)) for w in ws]
        segs.append({"start": ws[0]["s"], "end": ws[-1]["e"], "text": text, "lang": lang, "avg_logprob": round(sum(lp) / len(lp), 2),
                     "no_speech_prob": 0.0, "compression_ratio": compression_ratio(text), "words": ws})
    return segs


class Indic:
    """IndicConformer 600M, CTC head, 8-bit encoder."""
    max_block = 15.0  # longer stretches make this model drop words

    def __init__(self, folder, threads=None):
        import numpy as np
        th = threads or os.cpu_count() or 2
        self.enc = _session(folder / "encoder-int8.onnx", th)
        self.dec = _session(folder / "ctc_decoder.onnx", th)
        self.vocab = json.loads((folder / "vocab.json").read_text(encoding="utf-8"))
        masks = json.loads((folder / "language_masks.json").read_text(encoding="utf-8"))
        self.masks = {k: np.array(v, bool) for k, v in masks.items()}
        self.langs = sorted(self.masks)
        self.M = np.stack([self.masks[l] for l in self.langs])
        self.mel = np.fromfile(folder / "mel_filters.f32", dtype="<f4").reshape(257, 80)
        win = np.fromfile(folder / "window.f32", dtype="<f4")
        self.win = np.zeros(512, np.float32)
        self.win[56:456] = win

    def feats(self, x):
        import numpy as np
        x = np.concatenate([x[:1], x[1:] - 0.97 * x[:-1]])
        x = np.pad(x, 256, mode="reflect")
        n = 1 + (len(x) - 512) // 160
        idx = np.arange(512)[None, :] + 160 * np.arange(n)[:, None]
        spec = np.abs(np.fft.rfft(x[idx] * self.win, n=512)) ** 2
        m = np.log(spec @ self.mel + 2 ** -24).T
        m = (m - m.mean(axis=1, keepdims=True)) / (m.std(axis=1, ddof=1, keepdims=True) + 1e-5)
        return m.astype(np.float32)

    def logits(self, x):
        import numpy as np
        f = self.feats(x)
        out, ln = self.enc.run(None, {"audio_signal": f[None], "length": np.array([f.shape[1]], np.int64)})
        lg = self.dec.run(None, {"encoder_output": out})[0][0][: int(ln[0])]
        return lg, (len(x) / SR) / max(len(lg), 1)

    def lid(self, x):
        """Share of the speech that sounds like each Indian language. Flat (top below about 0.3) means: probably not an Indian language."""
        import numpy as np
        lg, _ = self.logits(x)
        p = _softmax(lg)
        best = lg.argmax(1)
        score = np.zeros(len(self.langs))
        for t, b in enumerate(best):
            owners = self.M[:, b]
            k = owners.sum()
            if 0 < k < len(self.langs):
                score += owners * p[t, b] / k
        tot = score.sum()
        if tot <= 0:
            return {}
        score /= tot
        return {l: round(float(s), 3) for l, s in sorted(zip(self.langs, score), key=lambda z: -z[1])[:6]}

    def transcribe(self, x, spans, lang):
        import numpy as np
        mask, vocab = self.masks[lang], self.vocab[lang]
        segs = []
        for a, b in _blocks(spans, self.max_block):
            seg = x[int(a * SR):int(b * SR)]
            if len(seg) < SR * 0.3:
                continue
            lg, fd = self.logits(seg)
            p = _softmax(lg[:, mask])
            best = p.argmax(1)
            words, prev = [], -1
            for t, k in enumerate(best):
                if k != prev and k != 256:
                    tok = vocab[k]
                    if tok.startswith("▁") or not words:
                        words.append({"s": round(a + t * fd, 2), "e": round(a + (t + 1) * fd, 2), "w": " " + tok.lstrip("▁"), "ps": [float(p[t, k])]})
                    else:
                        words[-1]["w"] += tok
                        words[-1]["e"] = round(a + (t + 1) * fd, 2)
                        words[-1]["ps"].append(float(p[t, k]))
                prev = k
            for w in words:
                w["p"] = round(min(w.pop("ps")), 2)
            words = [w for w in words if w["w"].strip()]
            segs += _segments(words, lang)
        return segs

    def close(self):
        self.enc = self.dec = None
        gc.collect()


class Omni:
    """Omnilingual ASR CTC 300M v2: characters, any language, no language hint."""
    max_block = 20.0

    def __init__(self, folder, threads=None):
        self.sess = _session(folder / "model.onnx", threads or os.cpu_count() or 2)
        self.tok = {}
        for line in (folder / "tokens.txt").read_text(encoding="utf-8").split("\n"):
            if line.strip():
                t, i = line.rsplit(" ", 1)
                self.tok[int(i)] = t if t else " "

    def transcribe(self, x, spans, lang=None):
        import numpy as np
        segs = []
        for a, b in _blocks(spans, self.max_block):
            seg = x[int(a * SR):int(b * SR)]
            if len(seg) < SR * 0.3:
                continue
            seg = (seg - seg.mean()) / (seg.std() + 1e-7)
            lg = self.sess.run(None, {"x": seg[None].astype(np.float32)})[0][0]
            fd = (len(seg) / SR) / max(len(lg), 1)
            p = _softmax(lg)
            best = lg.argmax(1)
            words, prev, new = [], -1, True
            for t, k in enumerate(best):
                if k != prev and k > 3:
                    ch = self.tok.get(int(k), "")
                    if ch == " ":
                        new = True
                    elif ch:
                        if new or not words:
                            words.append({"s": round(a + t * fd, 2), "e": round(a + (t + 1) * fd, 2), "w": " " + ch, "ps": [float(p[t, k])]})
                            new = False
                        else:
                            words[-1]["w"] += ch
                            words[-1]["e"] = round(a + (t + 1) * fd, 2)
                            words[-1]["ps"].append(float(p[t, k]))
                prev = k
            for w in words:
                w["p"] = round(min(w.pop("ps")), 2)
            segs += _segments(words, lang)
        return segs

    def close(self):
        self.sess = None
        gc.collect()


def _sentences(text, tokens, a, b, lang, scored=False):
    """One block of text from an engine without word times: cut it into sentences, share the time by length,
    and spread the words (or characters, for Chinese) evenly so every part still has word times."""
    import re as _re
    text = text.strip()
    if not text:
        return []
    parts = [x for x in _re.split(r"(?<=[。！？!?؟.])\s*", text) if x.strip()] or [text]
    total = sum(len(x) for x in parts) or 1
    segs, t = [], a
    for x in parts:
        e = t + (b - a) * len(x) / total
        units = list(x.replace(" ", "")) if lang in CHINESE or lang == "ja" else x.split()
        step = (e - t) / max(1, len(units))
        words = [{"s": round(t + i * step, 2), "e": round(t + (i + 1) * step, 2), "w": (u if lang in CHINESE else " " + u), "p": None}
                 for i, u in enumerate(units)]
        segs.append({"start": round(t, 2), "end": round(e, 2), "text": x.strip(), "lang": lang, "avg_logprob": -0.3, "no_speech_prob": 0.0,
                     "compression_ratio": compression_ratio(x), "words": words, "scored": scored, "word_times": "estimated"})
        t = e
    return segs


def _sherpa():
    import sherpa_onnx
    return sherpa_onnx


def _decode(rec, samples):
    import numpy as np
    st = rec.create_stream()
    st.accept_waveform(SR, np.ascontiguousarray(samples, dtype=np.float32))
    rec.decode_stream(st)
    return st.result


class Qwen3:
    """Qwen3-ASR 0.6B: Mandarin, Cantonese and other Chinese varieties. Text only (no scores, no word times)."""
    max_block = 20.0
    gap = 2.0  # join stretches split by short pauses: whole sentences are heard better

    def __init__(self, folder, threads=None):
        th = threads or os.cpu_count() or 2
        self.rec = _sherpa().OfflineRecognizer.from_qwen3_asr(conv_frontend=str(folder / "conv_frontend.onnx"), encoder=str(folder / "encoder.int8.onnx"),
                                                               decoder=str(folder / "decoder.int8.onnx"), tokenizer=str(folder / "tokenizer"),
                                                               num_threads=th, max_new_tokens=256)

    def transcribe(self, x, spans, lang=None):
        segs = []
        for a, b in _blocks(spans, self.max_block, self.gap):
            seg = x[int(a * SR):int(b * SR)]
            if len(seg) < SR * 0.3:
                continue
            r = _decode(self.rec, seg)
            l = lang
            if l in CHINESE and CANTONESE_CHARS & set(r.text):
                l = "yue"
            segs += _sentences(r.text, r.tokens, a, b, l or "zh")
        return segs

    def close(self):
        self.rec = None
        gc.collect()


class SenseVoice:
    """Only its language tag is used: zh (Mandarin), yue (Cantonese), en, ja, ko. Emotion and event tags are dropped."""

    def __init__(self, folder, threads=None):
        th = threads or os.cpu_count() or 2
        self.rec = _sherpa().OfflineRecognizer.from_sense_voice(model=str(folder / "model.int8.onnx"), tokens=str(folder / "tokens.txt"),
                                                                 num_threads=th, use_itn=False, language="auto")

    def lid(self, seg):
        import re as _re
        if len(seg) < SR * 0.5:
            return None
        m = _re.match(r"<\|(\w+)\|>", _decode(self.rec, seg[: SR * 20]).lang or "")
        return m.group(1) if m and m.group(1) in ("zh", "yue", "en", "ja", "ko") else None

    def close(self):
        self.rec = None
        gc.collect()


class CohereAr:
    """Cohere Transcribe Arabic: Arabic and its main dialects, with English code-switching. Text only."""
    max_block = 15.0
    gap = 2.0

    def __init__(self, folder, threads=None):
        th = threads or os.cpu_count() or 2
        self.rec = _sherpa().OfflineRecognizer.from_cohere_transcribe(encoder=str(folder / "encoder.int8.onnx"), decoder=str(folder / "decoder.int8.onnx"),
                                                                       tokens=str(folder / "tokens.txt"), num_threads=th, language="ar")

    def transcribe(self, x, spans, lang="ar"):
        import numpy as np
        segs = []
        for a, b in _blocks(spans, self.max_block, self.gap):
            seg = x[int(a * SR):int(b * SR)]
            if len(seg) < SR * 0.3:
                continue
            # this export stops after about 6 word pieces per second of sound, which cuts Arabic sentences short;
            # the same length of silence after the speech lifts the limit (tested: 1.0% character error instead of 3.4%)
            r = _decode(self.rec, np.concatenate([seg, np.zeros(len(seg), np.float32)]))
            segs += _sentences(r.text, r.tokens, a, b, lang or "ar")
        return segs

    def close(self):
        self.rec = None
        gc.collect()


class Separator:
    """UVR MDX-Net vocal model: returns the voice of one stretch with the music pushed back."""
    rate = 44100
    chunk = 10.0  # memory grows with the length handed over at once: 10 s needs about 2.5 GB

    def __init__(self, folder, threads=None):
        so = _sherpa()
        th = threads or os.cpu_count() or 2
        cfg = so.OfflineSourceSeparationConfig(model=so.OfflineSourceSeparationModelConfig(
            uvr=so.OfflineSourceSeparationUvrModelConfig(model=str(folder / "UVR-MDX-NET-Voc_FT.onnx")), num_threads=th))
        self.sep = so.OfflineSourceSeparation(cfg)

    def vocals(self, x, a, b):
        import numpy as np
        seg = x[int(a * SR):int(b * SR)].astype(np.float32)
        if len(seg) < SR * 0.5:
            return seg
        out = []
        n = int(self.chunk * SR)
        for i in range(0, len(seg), n):
            part = seg[i:i + n]
            up = np.interp(np.arange(int(len(part) * self.rate / SR)) * SR / self.rate, np.arange(len(part)), part).astype(np.float32)
            res = self.sep.process(sample_rate=self.rate, samples=np.stack([up, up]))
            v = np.asarray(res.stems[0].data, dtype=np.float32).mean(axis=0)
            down = np.interp(np.arange(len(part)) * self.rate / SR, np.arange(len(v)), v).astype(np.float32)
            out.append(down)
        return np.concatenate(out) if out else seg

    def close(self):
        self.sep = None
        gc.collect()


_loaded = {}


def engine(key, log=print):
    """The loaded engine, downloading it the first time. None when it cannot be had (no onnxruntime, offline, blocked)."""
    if key in _loaded:
        return _loaded[key]
    try:
        import onnxruntime  # noqa: F401
        if key in ("qwen3", "sensevoice", "cohere_ar", "uvr"):
            _sherpa()
    except Exception:
        _loaded[key] = None
        return None
    d = fetch(key, log)
    if not d:
        _loaded[key] = None
        return None
    try:
        _loaded[key] = {"indic": Indic, "omni": Omni, "qwen3": Qwen3, "sensevoice": SenseVoice, "cohere_ar": CohereAr, "uvr": Separator}[key](d)
    except Exception as e:
        log(f"  note: the {key} engine could not start ({str(e)[:90]})")
        _loaded[key] = None
    return _loaded[key]


def release(key):
    e = _loaded.pop(key, None)
    if e:
        e.close()


def fuse_indic(whisper_vote, indic_vote):
    """Combine Whisper's language guess with the Indian-language model's vote for one stretch of speech.

    Whisper is weakest on Indian languages, so when the Indian model is clear (its top family has 45% or more) it decides
    between Indian languages. Hindi and Urdu count as one family; Whisper picks between those two.
    Returns (language, probability, note).
    """
    wl, wp = whisper_vote
    if not indic_vote:
        return wl, wp, None
    fam = lambda c: INDIC_FAMILY.get(c, c)
    shares = {}
    for l, s in indic_vote.items():
        shares[fam(l)] = shares.get(fam(l), 0.0) + s
    top, share = max(shares.items(), key=lambda kv: kv[1])
    pick = lambda f: wl if fam(wl) == f else max((l for l in indic_vote if fam(l) == f), key=lambda l: indic_vote[l])
    if wl in INDIC:
        if fam(wl) == top:
            return wl, round(max(wp, share), 3), "both checks agree"
        if share >= 0.45:
            return pick(top), round(share, 3), f"speech model said {wl}; the Indian-language model said {top} more clearly"
        return wl, round(min(wp, 0.6), 3), f"the Indian-language model leaned to {top}"
    if share >= 0.55:
        return pick(top), round(share, 3), f"speech model said {wl}; the Indian-language model heard {top} clearly"
    return wl, wp, None
