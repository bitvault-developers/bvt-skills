#!/usr/bin/env python3
"""BVT Link Lens picture engine 1.9.0: finds the cuts, picks the frames worth looking at, and describes them.

- TransNetV2 (Soucek and Lokoc, MIT): an AI shot-cut finder. The first time, an 8-bit copy is made on this machine from
  the pinned model (about 20 seconds; needs the onnx package): about 2.5 times faster with the same cuts on the tests.
  Used on clips up to 7.5 minutes (25 with --detail deep); without the 8-bit copy, 3 and 10 minutes.
  Longer clips use the simple picture-change count, which is faster and less exact.
- SigLIP 2 base (Google, Apache 2.0): turns each candidate frame into a "meaning" vector. Frames are picked for
  coverage (one per shot), difference from what is already picked, and sharpness; near copies are dropped.
  The same vectors give neutral shot labels (close-up, screen recording, text card ...) and a picture search
  ("find the moment where ...").
- Florence-2 base (Microsoft, MIT): a short machine caption and an object list for a few picked frames.
- SmolVLM2 500M (Hugging Face, Apache-2.0), only with --vision rich: two or three sentences per key frame (setting, objects,
  action, readable text), through llama-cpp-python. The same neutral-wording filter is applied.
  Words about people's gender, age, looks, ethnicity or mood are rewritten neutrally ("a person"), and nobody is
  identified. People are only counted, from the object boxes.
- Style facts in plain numbers: brightness, contrast, colour, palette, and camera movement (still, pan, zoom).
- Content Credentials (C2PA, through c2pa-python): read when a file carries them, in three plain states.

All models are downloaded once at a pinned version and checked by SHA-256, and all run on CPU through ONNX Runtime.
"""
import gc, hashlib, json, math, os, re, subprocess, sys, time
from pathlib import Path

ROOT = Path(os.environ.get("LENS_MODELS") or Path.home() / ".cache" / "bvt-link-lens" / "models") / "vision"
MODELS = {
    "transnet": {"repo": "edgetools/transnetv2", "rev": "4b2cef0e4f246904228785e9f0a693a2363e0a6b", "mb": 31,
                 "name": "TransNetV2 shot-cut finder, ONNX",
                 "licence": "MIT. Model by Tomas Soucek and Jakub Lokoc (Charles University); ONNX copy by edgetools on Hugging Face",
                 "files": {"transnetv2.onnx": "c4d54a682bace32f25136ef83ca2c9d403e8f8193775efeb995172a0d95a8e0c"}},  # gitleaks:allow (public SHA-256 of a model file)
    "siglip2": {"repo": "onnx-community/siglip2-base-patch16-224-ONNX", "rev": "ba1f3b0843f24bc5417d38e19c37b287d719b2f4", "mb": 690,
                "name": "SigLIP 2 base 224 (Google), ONNX picture model + 8-bit text model",
                "licence": "Apache 2.0. Model by Google; ONNX export by onnx-community on Hugging Face",
                "files": {"onnx/vision_model.onnx": "c0573e3f4140c3a7c4e9cc5912bd6b26a033b46a6a8e8af26cbea262b163bcad",  # gitleaks:allow (public SHA-256 of a model file)
                          "onnx/text_model_int8.onnx": "3a0603d3a00c05a80a6ded4743c16aaac7b1e62cdcc7e362e7ce418659b96400",  # gitleaks:allow (public SHA-256 of a model file)
                          "tokenizer.json": None}},
    "florence2": {"repo": "onnx-community/Florence-2-base-ft", "rev": "e88a44eaf3791a35eae0c5a47b3dbcd36e67eb6f", "mb": 550,
                  "name": "Florence-2 base (Microsoft), ONNX, 8-bit text parts",
                  "licence": "MIT. Model by Microsoft; ONNX export by onnx-community on Hugging Face",
                  "files": {"onnx/vision_encoder.onnx": "d67258cdfdebfa21285dad9e7bd4bd99725236d0aaef9e474a1b24a6ec471351",  # gitleaks:allow (public SHA-256 of a model file)
                            "onnx/embed_tokens_int8.onnx": "6b2258db1c8ee9b160576ccde3cd3814d83a2edaed0dd1c6ca9ff3c38fa62214",  # gitleaks:allow (public SHA-256 of a model file)
                            "onnx/encoder_model_int8.onnx": "f4ad7a68f1fb875d3bcf735ea14a7021b7ba7e83baf7cf10289881b4ed6d9b85",  # gitleaks:allow (public SHA-256 of a model file)
                            "onnx/decoder_model_merged_int8.onnx": "f22f52f980c33df0efa15932c2f3db6d9d3595ce6387eca938b8cfe23dc4c641",  # gitleaks:allow (public SHA-256 of a model file)
                            "tokenizer.json": None}},
}
MODELS["smolvlm2"] = {"repo": "ggml-org/SmolVLM2-500M-Video-Instruct-GGUF", "rev": "ccd7aae53bcb1997355c2f094959e72b3642ce17", "mb": 545,
                      "name": "SmolVLM2 500M (Hugging Face), 8-bit GGUF + picture projector",
                      "licence": "Apache 2.0. Model by Hugging Face; GGUF by ggml-org",
                      "files": {"SmolVLM2-500M-Video-Instruct-Q8_0.gguf": "6f67b8036b2469fcd71728702720c6b51aebd759b78137a8120733b4d66438bc",  # gitleaks:allow (public SHA-256 of a model file)
                                "mmproj-SmolVLM2-500M-Video-Instruct-Q8_0.gguf": "921dc7e259f308e5b027111fa185efcbf33db13f6e35749ddf7f5cdb60ef520b"}}  # gitleaks:allow (public SHA-256 of a model file)
LABEL = {"transnet": "TransNetV2", "siglip2": "SigLIP 2 base", "florence2": "Florence-2 base", "smolvlm2": "SmolVLM2 500M"}
RICH = {"standard": 6, "deep": 16}
RICH_PROMPT = ("Describe this video frame in two or three short sentences: the setting, the objects, what is happening, and any text you can read. "
               "Refer to people only as 'a person' or 'people'. Do not guess anyone's identity, age, gender, ethnicity or emotions.")
IDENTITY = re.compile(r"\b(named|called|known as|celebrity|famous|actor|actress|singer|rapper|politician|president|prime minister|influencer|youtuber)\b", re.I)
SHOTS_AI_MAX_S = {"standard": 180, "deep": 600}  # the full-size shot finder
SHOTS_AI_MAX_S_INT8 = {"standard": 450, "deep": 1500}  # the 8-bit copy: the same time budget
INT8 = ROOT / "transnet" / "transnetv2-int8.onnx"
# Moving test pictures made by ffmpeg itself (the same on every machine): what the 8-bit copy is tuned and checked on.
CAL_SOURCES = ["mandelbrot=s=96x54:r=25", "testsrc2=s=96x54:r=25", "cellauto=s=96x54:r=25:rule=110", "gradients=s=96x54:r=25:speed=0.05:seed=7",
               "life=s=96x54:r=25:mold=10:ratio=0.2:seed=3", "smptehdbars=s=96x54:r=25", "rgbtestsrc=s=96x54:r=25", "sierpinski=s=96x54:r=25:seed=5"]
CHECK_SOURCES = ["mandelbrot=s=96x54:r=25:start_scale=1.5", "cellauto=s=96x54:r=25:rule=30", "life=s=96x54:r=25:ratio=0.4:seed=11",
                 "gradients=s=96x54:r=25:speed=0.1:seed=21", "testsrc=s=96x54:r=25"]
CANDIDATES = {"standard": (72, 120), "deep": (160, 240)}  # (clips up to 2 min, longer clips)
CAPTIONS = {"standard": 8, "deep": 24}


def _asr():
    here = str(Path(__file__).resolve().parent)
    if here not in sys.path:
        sys.path.insert(0, here)
    import lens_asr
    return lens_asr


def fetch(key, log=print):
    try:
        return _asr().fetch(key, log, registry=MODELS, root=ROOT)
    except Exception as e:
        log(f"  note: the {LABEL[key]} model could not be fetched ({str(e)[:120]})")
        return None


def have(key):
    d = ROOT / key
    return all((d / f).exists() for f in MODELS[key]["files"])


def mode(opts=None, detail="standard"):
    """off: the old frame picker only. light: shots, picker, labels, style. full: also captions and object lists."""
    m = str((opts or {}).get("vision") or os.environ.get("LENS_VISION") or "auto").lower()
    if detail == "quick" or m in ("off", "no", "0", "none"):
        return "off"
    if m in ("rich", "describe", "vlm"):
        return "rich"
    return "light" if m in ("light", "lite", "shots") else "full"


def _sess(path):
    import onnxruntime as ort
    so = ort.SessionOptions()
    so.intra_op_num_threads = max(1, min(4, os.cpu_count() or 2))
    so.log_severity_level = 3
    return ort.InferenceSession(str(path), so, providers=["CPUExecutionProvider"])


def _ts(sec):
    sec = max(0, float(sec)); h, m, s = int(sec // 3600), int(sec % 3600 // 60), int(sec % 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


# ---------------------------------------------------------------- decoding

def decode(video, work, cand_fps, shot_fps, limit_s=None):
    """One pass over the video: tiny 48x27 frames for the cut finder and 224x224 candidates for the picker."""
    import numpy as np
    work.mkdir(parents=True, exist_ok=True)
    t_raw, s_raw = work / "_t.raw", work / "_s.raw"
    fc = (f"[0:v]split=2[a][b];[a]fps={shot_fps},scale=48:27:flags=fast_bilinear[t];[b]fps={cand_fps:.5f},scale=224:224:flags=bilinear[s]")
    tail = ["-filter_complex", fc, "-map", "[t]", "-f", "rawvideo", "-pix_fmt", "rgb24", str(t_raw),
            "-map", "[s]", "-f", "rawvideo", "-pix_fmt", "rgb24", str(s_raw)]
    lim = ["-t", f"{limit_s:.1f}"] if limit_s else []
    for fast in (["-threads", "0", "-skip_loop_filter", "all", "-flags2", "fast"], ["-threads", "0"]):
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", *fast, "-i", str(video), *lim, *tail], capture_output=True, timeout=3600)
        if r.returncode == 0 and s_raw.exists() and s_raw.stat().st_size:
            break
    else:
        raise RuntimeError("the video could not be decoded for the picture models")
    small = np.fromfile(t_raw, np.uint8).reshape(-1, 27, 48, 3)
    cand = np.fromfile(s_raw, np.uint8).reshape(-1, 224, 224, 3)
    t_raw.unlink(missing_ok=True); s_raw.unlink(missing_ok=True)
    return small, cand


# ---------------------------------------------------------------- cuts

def _lav(src, sec):
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", src, "-t", str(sec), "-vf", "scale=48:27", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True, timeout=60).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 27, 48, 3)


def test_windows(sources):
    """100-frame windows from ffmpeg test pictures: each pair joined once by a hard cut and once by a 20-frame fade."""
    import numpy as np
    clips = []
    for s in sources:
        try:
            c = _lav(s, 3)
            if len(c) >= 70:
                clips.append(c)
        except Exception:
            pass
    wins = []
    for i in range(len(clips)):
        a, b = clips[i], clips[(i + 1) % len(clips)]
        wins.append(np.concatenate([a[:50], b[:50]]))
        w = np.linspace(0, 1, 20)[:, None, None, None]
        wins.append(np.concatenate([a[:40], (a[50:70] * (1 - w) + b[:20] * w).astype(np.uint8), b[20:60]]))
    return wins


def _probs(sess, win):
    import numpy as np
    p = sess.run(None, {"input": win[None].astype(np.float32)})[0][0, :, 0]
    return 1 / (1 + np.exp(-p)) if (p.max() > 1 or p.min() < 0) else p


def transnet_int8(log=print):
    """Path to an 8-bit TransNetV2 made on this machine from the pinned model and checked against it, or None (use the full one)."""
    if os.environ.get("LENS_TRANSNET", "").lower() in ("fp32", "full"):
        return None
    ok = INT8.with_suffix(".ok")
    try:
        if INT8.exists() and ok.exists() and ok.read_text().split()[0] == _sha(INT8):
            return INT8
    except Exception:
        pass
    src = ROOT / "transnet" / "transnetv2.onnx"
    if not src.exists():
        return None
    try:
        import numpy as np
        import onnx  # noqa: F401  (needed by the quantizer)
        from onnxruntime.quantization import CalibrationDataReader, QuantFormat, QuantType, quantize_static
    except Exception:
        return None
    log("  making a faster 8-bit copy of the shot finder (once, about 20 seconds) ...")
    tmp = INT8.with_suffix(".part.onnx")
    try:
        cal = test_windows(CAL_SOURCES)
        if len(cal) < 8:
            raise RuntimeError("ffmpeg test pictures not available")

        class Reader(CalibrationDataReader):
            def __init__(self):
                self.it = iter([{"input": w[None].astype(np.float32)} for w in cal])

            def get_next(self):
                return next(self.it, None)

        quantize_static(str(src), str(tmp), Reader(), quant_format=QuantFormat.QDQ, activation_type=QuantType.QUInt8,
                        weight_type=QuantType.QInt8, per_channel=True)
        full, small = _sess(src), _sess(tmp)
        worst, agree = 0.0, True
        for w in test_windows(CHECK_SOURCES):
            a, b = _probs(full, w), _probs(small, w)
            worst = max(worst, float(np.abs(a - b).max()))
            agree = agree and bool(((a > 0.5) == (b > 0.5)).all())
        del full, small
        gc.collect()
        if worst > 0.15 or not agree:
            tmp.unlink(missing_ok=True)
            log(f"  note: the 8-bit shot finder did not match the full one closely enough (largest gap {worst:.2f}); using the full one")
            return None
        tmp.replace(INT8)
        ok.write_text(f"{_sha(INT8)} largest_gap={worst:.3f}\n")
        return INT8
    except Exception as e:
        tmp.unlink(missing_ok=True)
        log(f"  note: could not make the 8-bit shot finder ({str(e)[:100]}); using the full one")
        return None


def _sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def cuts_ai(small, thr=0.5, model=None):
    """TransNetV2 over 25 fps frames: windows of 100, keep the middle 50."""
    import numpy as np
    sess = _sess(model or ROOT / "transnet" / "transnetv2.onnx")
    n = len(small)
    pad_e = 25 + (50 - n % 50) % 50
    x = np.concatenate([np.repeat(small[:1], 25, 0), small, np.repeat(small[-1:], pad_e, 0)])
    preds = []
    for i in range(0, len(x) - 99, 50):
        o = sess.run(None, {"input": x[None, i:i + 100].astype(np.float32)})[0]
        preds.append(o[0, 25:75, 0])
    del sess; gc.collect()
    p = np.concatenate(preds)[:n].astype(np.float32)
    if p.max() > 1 or p.min() < 0:
        p = 1 / (1 + np.exp(-p))
    return _runs(p, thr, 25.0), p


def cuts_simple(small, fps):
    """Picture-change cuts: big jumps in the tiny frames."""
    import numpy as np
    g = small.astype(np.float32).mean(axis=3)
    if len(g) < 2:
        return [], np.zeros(len(g), np.float32)
    d = np.abs(np.diff(g, axis=0)).mean(axis=(1, 2))
    p = np.concatenate([[0.0], np.clip(d / 50.0, 0, 1)]).astype(np.float32)
    return _runs(p, 0.5, fps), p


def _runs(p, thr, fps):
    out, i, n = [], 0, len(p)
    while i < n:
        if p[i] > thr:
            j = i
            while j + 1 < n and p[j + 1] > thr:
                j += 1
            k = i + int(p[i:j + 1].argmax())
            out.append({"t": round(k / fps, 2), "p": round(float(p[k]), 2), "gradual": (j - i) >= 3})
            i = j + 1
        else:
            i += 1
    return out


def shots_from(cuts, dur):
    keep, last = [], 0.0
    for c in cuts:
        if c["t"] - last >= 0.3 and dur - c["t"] >= 0.3:
            keep.append(c); last = c["t"]
    edges = [0.0] + [c["t"] for c in keep] + [dur]
    return keep, [{"n": k + 1, "start": round(edges[k], 2), "end": round(edges[k + 1], 2)} for k in range(len(edges) - 1)]


# ---------------------------------------------------------------- SigLIP 2

SHOT_LABELS = {
    "kind": {
        "camera footage": ["a photo taken with a camera", "real camera footage of a scene"],
        "phone screen recording": ["a screenshot of a mobile phone app", "a screen recording of a smartphone interface"],
        "computer screen": ["a screenshot of a computer desktop or a website", "a screen recording of software on a computer"],
        "text card or slide": ["a slide with large text", "text written on a plain background"],
        "chart or table": ["a chart or graph", "a table of numbers"],
        "animation or drawing": ["a cartoon or animation", "a 3d rendered animation"],
        "video game": ["a screenshot of a video game", "video game footage"],
        "product shot": ["a product photo on a clean background", "a close-up photo of a product"],
        "document or paper": ["a photo of a paper document", "a page of printed text"],
    },
    "framing": {
        "close-up": ["a close-up photo of a face", "an extreme close-up shot"],
        "medium shot": ["a medium shot of a person from the waist up", "a person talking to the camera"],
        "wide shot": ["a wide shot showing a large scene", "a wide establishing shot of a place"],
        "no people": ["a photo with no people in it", "an empty scene without any person"],
    },
    "setting": {
        "indoors": ["a photo taken indoors in a room", "an indoor scene"],
        "outdoors, nature": ["a photo of nature outdoors", "a natural landscape"],
        "outdoors, city": ["a city street", "buildings in a city"],
        "studio or plain background": ["a plain studio background", "a seamless backdrop in a photo studio"],
    },
}
NOT_CAMERA = {"phone screen recording", "computer screen", "text card or slide", "chart or table", "document or paper", "video game", "animation or drawing"}


class Siglip:
    def __init__(self):
        self.d = ROOT / "siglip2"
        self.vis = self.txt = self.tok = None

    def images(self, arr):
        """arr: (N, 224, 224, 3) uint8 -> unit vectors (N, 768)."""
        import numpy as np
        if self.vis is None:
            self.vis = _sess(self.d / "onnx" / "vision_model.onnx")
        out = []
        for i in range(0, len(arr), 8):
            x = (arr[i:i + 8].astype(np.float32) / 255.0 - 0.5) / 0.5
            out.append(self.vis.run(None, {"pixel_values": x.transpose(0, 3, 1, 2).copy()})[1])
        e = np.concatenate(out).astype(np.float32)
        return e / np.linalg.norm(e, axis=1, keepdims=True)

    def texts(self, texts, cache=True):
        import numpy as np
        key = hashlib.sha1(("\n".join(texts) + MODELS["siglip2"]["rev"]).encode()).hexdigest()[:16]
        p = self.d / f"text-{key}.npy"
        if cache and p.exists():
            return np.load(p)
        if self.txt is None:
            from tokenizers import Tokenizer
            self.txt = _sess(self.d / "onnx" / "text_model_int8.onnx")
            self.tok = Tokenizer.from_file(str(self.d / "tokenizer.json"))
        ids = []
        for t in texts:
            enc = self.tok.encode(t.lower()).ids[:64]
            ids.append(enc + [0] * (64 - len(enc)))
        e = self.txt.run(None, {"input_ids": np.array(ids, np.int64)})[1].astype(np.float32)
        e = e / np.linalg.norm(e, axis=1, keepdims=True)
        if cache:
            try:
                np.save(p, e)
            except Exception:
                pass
        return e

    def free(self):
        self.vis = self.txt = self.tok = None
        gc.collect()


def label_vectors(sg):
    import numpy as np
    flat = [(cat, lab, pr) for cat, labs in SHOT_LABELS.items() for lab, prs in labs.items() for pr in prs]
    T = sg.texts([pr for _, _, pr in flat])
    out = {}
    for (cat, lab, _), v in zip(flat, T):
        out.setdefault(cat, {}).setdefault(lab, []).append(v)
    for cat in out:
        for lab in out[cat]:
            m = np.mean(out[cat][lab], axis=0)
            out[cat][lab] = m / np.linalg.norm(m)
    return out


def labels_for(E, LV):
    """Per frame: the best label in each group, with a margin; 'unsure' when the top two are close."""
    import numpy as np
    res = []
    for e in E:
        row = {}
        for cat, labs in LV.items():
            names = list(labs)
            s = np.array([float(e @ labs[n]) for n in names])
            o = np.argsort(-s)
            row[cat] = {"label": names[o[0]], "score": round(float(s[o[0]]), 3), "margin": round(float(s[o[0]] - s[o[1]]), 3)}
        if row["kind"]["label"] in NOT_CAMERA:
            row.pop("framing", None)
        res.append(row)
    return res


def shares(rows, cat):
    from collections import Counter
    c = Counter(r[cat]["label"] for r in rows if cat in r and r[cat]["margin"] >= 0.005)
    tot = sum(c.values())
    return [{"label": k, "share": round(v / tot, 2)} for k, v in c.most_common()] if tot else []


# ---------------------------------------------------------------- picking

def sharpness(arr):
    import numpy as np
    try:
        import cv2
        return np.array([cv2.Laplacian(cv2.cvtColor(a, cv2.COLOR_RGB2GRAY), cv2.CV_64F).var() for a in arr], np.float32)
    except Exception:
        g = arr.astype(np.float32).mean(axis=3)
        lap = -4 * g[:, 1:-1, 1:-1] + g[:, :-2, 1:-1] + g[:, 2:, 1:-1] + g[:, 1:-1, :-2] + g[:, 1:-1, 2:]
        return lap.reshape(len(arr), -1).var(axis=1).astype(np.float32)


def pick(E, times, sharp, bright, shots, cap, want):
    """Coverage first (one frame per shot), then the most different sharp frames, never two near copies."""
    import numpy as np
    n = len(E)
    if n == 0 or cap <= 0:
        return [], []
    ok = [i for i in range(n) if bright[i] >= 8] or list(range(n))
    rank = np.argsort(np.argsort(sharp)) / max(n - 1, 1)
    qual = 0.6 + 0.4 * rank
    picked = []
    def maxsim(i):
        return max((float(E[i] @ E[j]) for j in picked), default=-1.0)
    first = next((i for i in ok if times[i] >= 0.2), ok[0])
    picked.append(first)
    reps = []
    for s in shots:
        inside = [i for i in ok if s["start"] <= times[i] < s["end"] and i != first]
        if not inside or s["end"] - s["start"] < 0.7:
            continue
        mid, ln = (s["start"] + s["end"]) / 2, max(s["end"] - s["start"], 0.1)
        reps.append(max(inside, key=lambda i: qual[i] - 0.3 * abs(times[i] - mid) / ln))
    while reps and len(picked) < cap:
        i = max(reps, key=lambda i: (1 - maxsim(i)) * qual[i])
        reps.remove(i)
        if maxsim(i) > 0.97:
            continue
        picked.append(i)
    while len(picked) < cap:
        rest = [i for i in ok if i not in picked]
        if not rest:
            break
        i = max(rest, key=lambda i: (1 - maxsim(i)) * qual[i])
        m = maxsim(i)
        if m > 0.95 or (len(picked) >= want and 1 - m < 0.1):
            break
        picked.append(i)
    order = list(picked)
    return sorted(picked, key=lambda i: times[i]), order


# ---------------------------------------------------------------- style and movement

def style(arr):
    """Plain numbers about the look of the picked frames."""
    import numpy as np
    from PIL import Image
    a = arr.astype(np.float32) / 255.0
    luma = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    mx, mn = a.max(axis=3), a.min(axis=3)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    b, c, s = float(luma.mean()), float(luma.std()), float(sat.mean())
    warm = float((a[..., 0] - a[..., 2]).mean() * 255)
    strip = Image.fromarray(np.concatenate([np.asarray(Image.fromarray(x).resize((48, 48))) for x in arr], axis=1))
    q = strip.quantize(colors=6, method=Image.Quantize.MEDIANCUT)
    pal, counts = q.getpalette(), sorted(q.getcolors(), reverse=True)
    tot = sum(k for k, _ in counts)
    palette = [{"hex": "#%02x%02x%02x" % tuple(pal[3 * i:3 * i + 3]), "share": round(k / tot, 2)} for k, i in counts if k / tot >= 0.03]
    word = lambda v, lo, hi, w: w[0] if v < lo else w[2] if v > hi else w[1]
    return {"brightness": round(b, 2), "brightness_word": word(b, 0.3, 0.6, ("dark", "medium", "bright")),
            "contrast": round(c, 2), "contrast_word": word(c, 0.15, 0.25, ("low", "medium", "high")),
            "colour": round(s, 2), "colour_word": word(s, 0.2, 0.45, ("muted", "natural", "vivid")),
            "warmth": round(warm, 1), "warmth_word": word(warm, -12, 12, ("cool", "neutral", "warm")), "palette": palette}


def movement(cand, times, shots):
    """Camera movement between neighbouring candidates in the same shot: still, pan or tilt, zoom in, zoom out, handheld."""
    import numpy as np
    try:
        import cv2
    except Exception:
        return {}
    from collections import Counter
    c, per_shot = Counter(), {}
    def shot_of(t):
        return next((s["n"] for s in shots if s["start"] <= t < s["end"]), shots[-1]["n"] if shots else 1)
    for i in range(len(cand) - 1):
        dt = times[i + 1] - times[i]
        if dt <= 0 or dt > 1.3 or shot_of(times[i]) != shot_of(times[i + 1]):
            continue
        g0, g1 = cv2.cvtColor(cand[i], cv2.COLOR_RGB2GRAY), cv2.cvtColor(cand[i + 1], cv2.COLOR_RGB2GRAY)
        p0 = cv2.goodFeaturesToTrack(g0, 200, 0.01, 7)
        kind = "still"
        if p0 is not None and len(p0) >= 12:
            p1, st, _ = cv2.calcOpticalFlowPyrLK(g0, g1, p0, None)
            good = st.reshape(-1) == 1
            if good.sum() >= 10:
                M, _ = cv2.estimateAffinePartial2D(p0[good], p1[good], method=cv2.RANSAC)
                if M is not None:
                    sc = math.hypot(M[0, 0], M[1, 0])
                    mv = math.hypot(M[0, 2], M[1, 2]) / dt
                    z = (sc - 1) / dt
                    kind = ("zoom in" if z > 0.02 else "zoom out" if z < -0.02 else "pan or tilt" if mv >= 6 else "handheld" if mv >= 2 else "still")
        c[kind] += 1
        per_shot.setdefault(shot_of(times[i]), Counter())[kind] += 1
    tot = sum(c.values())
    if not tot:
        return {}
    return {"pairs": tot, "shares": [{"label": k, "share": round(v / tot, 2)} for k, v in c.most_common()],
            "by_shot": {str(k): v.most_common(1)[0][0] for k, v in per_shot.items()}}


# ---------------------------------------------------------------- Florence-2

PERSON = {"man": "person", "woman": "person", "men": "people", "women": "people", "boy": "person", "girl": "person", "boys": "people",
          "girls": "people", "guy": "person", "guys": "people", "lady": "person", "ladies": "people", "gentleman": "person",
          "gentlemen": "people", "male": "person", "female": "person", "males": "people", "females": "people", "child": "person",
          "children": "people", "kid": "person", "kids": "people", "toddler": "person", "toddlers": "people", "teen": "person",
          "teens": "people", "teenager": "person", "teenagers": "people", "baby": "person", "babies": "people", "infant": "person",
          "infants": "people", "husband": "person", "wife": "person", "mother": "person", "father": "person", "mom": "person",
          "dad": "person", "grandmother": "person", "grandfather": "person", "businessman": "person", "businesswoman": "person",
          "businessmen": "people", "businesswomen": "people", "schoolgirl": "person", "schoolboy": "person", "actress": "actor",
          "waitress": "server", "policeman": "police officer", "policewoman": "police officer", "fireman": "firefighter",
          "sportsman": "athlete", "sportswoman": "athlete", "spokesman": "spokesperson", "spokeswoman": "spokesperson",
          "cameraman": "camera operator", "salesman": "salesperson", "saleswoman": "salesperson", "human": "person", "humans": "people"}
NOUNS = "|".join(sorted(set(PERSON) | {"person", "people", "persons", "individual", "individuals", "player", "players", "worker", "workers",
                                       "student", "students", "face", "faces", "athlete", "actor", "model"}, key=len, reverse=True))
MODS = (r"young|younger|old|older|elderly|aged|middle[- ]aged|teenage|adult|little|small|tiny|pretty|beautiful|handsome|attractive|cute|sexy|"
        r"gorgeous|happy|sad|angry|smiling|laughing|crying|serious|worried|excited|surprised|upset|cheerful|joyful|confident|"
        r"asian|african(?:[- ]american)?|black|white|brown|indian|caucasian|hispanic|latino|latina|arab|arabic|middle[- ]eastern|"
        r"european|chinese|japanese|korean|american|muslim|hindu|christian|jewish|blonde|blond|brunette|redheaded|overweight|thin|skinny|fat|chubby")
EMOTION = r"happy|sad|angry|scared|frightened|surprised|excited|worried|upset|serious|cheerful|joyful|anxious|nervous|confident|bored|stressed|pensive|thoughtful|content|delighted|annoyed|shocked"


def neutral(text):
    """Rewrite a machine caption so it says nothing about a person's gender, age, looks, ethnicity, religion or mood."""
    s = " " + str(text or "") + " "
    s = re.sub(rf"\b(?:(?:{MODS})[ ,]+(?:and\s+)?)+(?=(?:{NOUNS})\b)", "", s, flags=re.I)
    s = re.sub(rf"\b({'|'.join(sorted(PERSON, key=len, reverse=True))})\b", lambda m: _case(m.group(0), PERSON[m.group(0).lower()]), s, flags=re.I)
    s = re.sub(r"\b(he|she) (is|was|has)\b", lambda m: _case(m.group(1), {"is": "they are", "was": "they were", "has": "they have"}[m.group(2).lower()]), s, flags=re.I)
    s = re.sub(r"\b(he|she)'s\b", lambda m: _case(m.group(1), "they're"), s, flags=re.I)
    s = re.sub(r"\b(he|she)\b", lambda m: _case(m.group(1), "they"), s, flags=re.I)
    s = re.sub(r"\b(himself|herself)\b", "themselves", s, flags=re.I)
    s = re.sub(r"\bhers\b", "theirs", s, flags=re.I)
    s = re.sub(r"\b(him|her)(?=\s*(?:[.,;:!?)]|$|and\b|or\b|to\b|in\b|on\b|at\b|with\b|from\b|by\b|as\b))", "them", s, flags=re.I)
    s = re.sub(r"\b(his|her)\b", "their", s, flags=re.I)
    s = re.sub(r"\b(?:and\s+)?(?:with|has|have|had|wearing)\s+an?\s+(?:\w+\s+)?(?:smile|frown|grin|expression|look)(?: on their face)?\b", "", s, flags=re.I)
    s = re.sub(r"\b(?:smiling|laughing|grinning|frowning|crying|smirking|pouting)(\s+(?:at|to(?:wards)?)\s+the\s+camera)\b", r"looking\1", s, flags=re.I)
    s = re.sub(r"\b(?:and\s+)?(?:smiling|laughing|grinning|frowning|crying|smirking|pouting)\b", "", s, flags=re.I)
    s = re.sub(rf"\b(?:who\s+)?(?:is|are|looks?|looking|seems?|appears?)\s+(?:very\s+|quite\s+)?(?:{EMOTION})\b", "", s, flags=re.I)
    s = re.sub(rf"\b(?:{EMOTION})\s+(?=expression|mood|face)", "", s, flags=re.I)
    s = re.sub(r"\b(a|an)\s+(?=([A-Za-z]))", lambda m: _art(m.group(1), m.group(2)), s, flags=re.I)
    s = re.sub(r"\s+([.,;:!?])", r"\1", s)
    s = re.sub(r"\s{2,}", " ", s).strip()
    s = re.sub(r"\s*\b(?:and|but|,)\s+(?:they|them)\s*([.,])", r"\1", s, flags=re.I)
    s = re.sub(r"\s*\b(?:and|,)\s*([.,])", r"\1", s)
    s = re.sub(r"\b([Aa]) person and a person\b", lambda m: "Two people" if m.group(1) == "A" else "two people", s)
    keep = []
    for sent in re.split(r"(?<=[.!?])\s+", s):
        bare = re.sub(r"[^\w\s']", "", sent).lower().split()
        if bare and len(bare) <= 4 and set(bare) <= {"the", "a", "person", "people", "they", "them", "is", "are", "was", "were", "looks", "look", "seems", "very"}:
            continue
        keep.append(sent[:1].upper() + sent[1:])
    return " ".join(keep).strip()


def _case(src, rep):
    return rep[:1].upper() + rep[1:] if src[:1].isupper() else rep


def _art(a, nxt):
    want = "an" if nxt.lower() in "aeio" else "a"
    return (want.capitalize() if a[:1].isupper() else want) + " "


def neutral_label(lab):
    lab = re.sub(r"\s+", " ", str(lab or "")).strip().lower()
    if lab in ("human face", "face"):
        return "face"
    return PERSON.get(lab, neutral(lab).lower())


PROMPT = {"<CAPTION>": "What does the image describe?", "<DETAILED_CAPTION>": "Describe in detail what is shown in the image.",
          "<MORE_DETAILED_CAPTION>": "Describe with a paragraph what is shown in the image.", "<OD>": "Locate the objects with category name in the image."}
PERSON_LABELS = {"person", "people"}


class Florence:
    def __init__(self):
        from tokenizers import Tokenizer
        d = ROOT / "florence2"
        self.vis = _sess(d / "onnx" / "vision_encoder.onnx")
        self.emb = _sess(d / "onnx" / "embed_tokens_int8.onnx")
        self.enc = _sess(d / "onnx" / "encoder_model_int8.onnx")
        self.dec = _sess(d / "onnx" / "decoder_model_merged_int8.onnx")
        self.tok = Tokenizer.from_file(str(d / "tokenizer.json"))
        self.dec_in = [i.name for i in self.dec.get_inputs()]
        self.dec_out = [o.name for o in self.dec.get_outputs()]

    def pixels(self, im):
        import numpy as np
        from PIL import Image
        a = np.asarray(im.convert("RGB").resize((768, 768), Image.BICUBIC), np.float32) / 255.0
        a = (a - np.array([0.485, 0.456, 0.406], np.float32)) / np.array([0.229, 0.224, 0.225], np.float32)
        return a.transpose(2, 0, 1)[None].astype(np.float32)

    def ask(self, feats, task, max_new=120):
        import numpy as np
        ids = np.array([self.tok.encode(PROMPT[task]).ids], np.int64)
        x = np.concatenate([feats, self.emb.run(None, {"input_ids": ids})[0]], 1)
        am = np.ones(x.shape[:2], np.int64)
        hid = self.enc.run(None, {"inputs_embeds": x, "attention_mask": am})[0]
        past = {n: np.zeros((1, 12, 0, 64), np.float32) for n in self.dec_in if n.startswith("past_key_values")}
        out, cur = [], 2
        for step in range(max_new):
            e = self.emb.run(None, {"input_ids": np.array([[cur]], np.int64)})[0]
            feed = {"encoder_attention_mask": am, "encoder_hidden_states": hid, "inputs_embeds": e, "use_cache_branch": np.array([step > 0])}
            feed.update(past)
            res = self.dec.run(None, feed)
            logits = res[0][0, -1]
            if step == 0:
                nxt = 0
            else:
                for i in range(len(out) - 2):
                    if out[i] == out[-2] and out[i + 1] == out[-1]:
                        logits[out[i + 2]] = -1e9
                nxt = int(logits.argmax())
            for name, val in zip(self.dec_out[1:], res[1:]):
                key = name.replace("present", "past_key_values")
                if step == 0 or ".decoder." in key:
                    past[key] = val
            if nxt == 2 and step > 0:
                break
            out.append(nxt); cur = nxt
        return self.tok.decode(out, skip_special_tokens=False)

    def look(self, im):
        feats = self.vis.run(None, {"pixel_values": self.pixels(im)})[0]
        cap = re.sub(r"</?s>|<pad>", "", self.ask(feats, "<DETAILED_CAPTION>", 90)).strip()
        cap = re.sub(r"^(?:in this (?:image|picture),? (?:we|you) can see|(?:the|this) (?:image|picture) (?:shows|is|depicts))\s+", "", cap, flags=re.I)
        od = self.ask(feats, "<OD>", 200)
        objs = {}
        for lab, locs in re.findall(r"([^<>]+?)((?:<loc_\d+>){4,})", re.sub(r"</?s>|<pad>", "", od)):
            n = len(re.findall(r"<loc_\d+>", locs)) // 4
            lab = neutral_label(lab)
            if lab:
                objs[lab] = objs.get(lab, 0) + n
        people = sum(v for k, v in objs.items() if k in PERSON_LABELS)
        return {"caption": neutral(cap), "objects": [{"label": k, "count": v} for k, v in sorted(objs.items(), key=lambda kv: -kv[1])][:15],
                "people": people, "faces": objs.get("face", 0)}


class _Quiet:
    """Silence the C library's own prints (llama.cpp writes straight to the terminal)."""

    def __enter__(self):
        sys.stdout.flush(); sys.stderr.flush()
        self.saved = (os.dup(1), os.dup(2))
        self.null = os.open(os.devnull, os.O_WRONLY)
        os.dup2(self.null, 1); os.dup2(self.null, 2)

    def __exit__(self, *a):
        os.dup2(self.saved[0], 1); os.dup2(self.saved[1], 2)
        for fd in (self.null, *self.saved):
            os.close(fd)


def rich_text(text):
    """A SmolVLM2 answer made neutral: no gender, age, looks or mood words, and no sentence that names or ranks a person."""
    t = re.sub(r"\s*,?\s*(?:and\s+)?(?:(?:is|are|seems?|appears?|looks?)\s+(?:to\s+be\s+)?)?(?:having\s+(?:fun|a\s+(?:good|great|nice)\s+time)|"
               r"enjoying\s+(?:it|themselves|himself|herself|the\s+\w+))", "", re.sub(r"\s+", " ", str(text or "")).strip(), flags=re.I)
    t = neutral(t)
    return " ".join(s for s in re.split(r"(?<=[.!?])\s+", t) if s and not IDENTITY.search(s)).strip()


def rich_describe(paths, log=print):
    """Two or three neutral sentences per picture file with SmolVLM2 500M. Returns {name: text} and the seconds taken."""
    t0 = time.time()
    try:
        from llama_cpp import Llama
        from llama_cpp.llama_chat_format import MTMDChatHandler
    except ImportError:
        log("  note: rich descriptions need llama-cpp-python (pip install llama-cpp-python); using the short captions only")
        return {}, 0
    d = fetch("smolvlm2", log) if paths else None
    if not d:
        return {}, 0
    import base64
    files = list(MODELS["smolvlm2"]["files"])
    out = {}
    with _Quiet():
        h = MTMDChatHandler(clip_model_path=str(d / files[1]), verbose=False, use_gpu=bool(os.environ.get("LENS_LLAMA_GPU")))
        llm = Llama(model_path=str(d / files[0]), chat_handler=h, n_ctx=4096, n_threads=max(1, min(8, os.cpu_count() or 2)), verbose=False, seed=42,
                    n_gpu_layers=99 if os.environ.get("LENS_LLAMA_GPU") else 0)
        for p in paths:
            try:
                from PIL import Image
                import io
                im = Image.open(p).convert("RGB")
                im.thumbnail((384, 384))  # one image tile: about 2.5 times faster than letting the model cut the frame into tiles
                buf = io.BytesIO()
                im.save(buf, "JPEG", quality=90)
                uri = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
                r = llm.create_chat_completion(messages=[{"role": "user", "content": [{"type": "image_url", "image_url": {"url": uri}},
                                                                                     {"type": "text", "text": RICH_PROMPT}]}],
                                               max_tokens=120, temperature=0.0)
                txt = rich_text(r["choices"][0]["message"]["content"])
                if txt:
                    out[Path(p).name] = txt
            except Exception as e:
                out[Path(p).name + ".error"] = str(e)[:120]
        del llm, h
    gc.collect()
    return out, round(time.time() - t0, 1)


def describe(paths, log=print):
    """Captions and object lists for picture files. Returns {name: {...}} and the seconds taken."""
    from PIL import Image
    t0 = time.time()
    if not paths or not fetch("florence2", log):
        return {}, 0
    fl = Florence()
    out = {}
    for p in paths:
        try:
            out[Path(p).name] = fl.look(Image.open(p))
        except Exception as e:
            out[Path(p).name] = {"error": str(e)[:120]}
    del fl; gc.collect()
    return out, round(time.time() - t0, 1)


# ---------------------------------------------------------------- Content Credentials (C2PA)

ACTION = {"created": "created", "opened": "opened", "edited": "edited", "color_adjustments": "colour adjusted", "cropped": "cropped",
          "resized": "resized", "converted": "converted", "placed": "had something placed in", "published": "published",
          "transcoded": "transcoded", "filtered": "filtered", "drawing": "drawn on", "removed": "had something removed",
          "repackaged": "repackaged", "orientation": "rotated", "unknown": "changed in an unrecorded way", "watermarked": "watermarked",
          "edited.metadata": "metadata edited", "redacted": "had something redacted", "translated": "translated", "produced": "produced"}
SOURCE = {"trainedAlgorithmicMedia": "made by an AI model", "compositeWithTrainedAlgorithmicMedia": "mixes AI-made parts with other media",
          "algorithmicMedia": "made by a computer program", "digitalCapture": "captured by a camera", "compositeCapture": "combined from camera captures",
          "computationalCapture": "captured by a camera with computational processing", "screenCapture": "a screen capture",
          "virtualRecording": "a recording of a virtual scene", "composite": "combined from several sources", "minorHumanEdits": "lightly edited by a person",
          "humanEdits": "edited by a person", "dataDrivenMedia": "made from data", "trainedAlgorithmicData": "data made by an AI model",
          "negativeFilm": "scanned from film", "positiveFilm": "scanned from film", "print": "scanned from a print", "digitalArt": "digital art made by a person",
          "compositeSynthetic": "mixes computer-made parts with other media"}
AI_SOURCES = {"trainedAlgorithmicMedia", "compositeWithTrainedAlgorithmicMedia", "trainedAlgorithmicData"}
MACHINE_SOURCES = {"algorithmicMedia", "compositeSynthetic"}
NONE_WORDS = ("No Content Credentials in this file. Most real photos and videos carry none, and apps often strip them when they "
              "re-save a file, so this says nothing either way about whether it is real or AI-made.")


def credentials(path):
    """Content Credentials in three plain states: checked and intact, present but failing, or none found."""
    try:
        import c2pa
    except Exception:
        return {"state": "not checked", "wording": "Content Credentials were not checked (install c2pa-python to read them)."}
    try:
        with c2pa.Reader(str(path)) as r:
            vstate = str(r.get_validation_state() or "")
            j = json.loads(r.json())
    except Exception as e:
        msg = f"{type(e).__name__} {e}"
        if re.search(r"ManifestNotFound|JUMBF|no manifest|not found", msg, re.I):
            return {"state": "none", "wording": NONE_WORDS}
        if re.search(r"NotSupported|unsupported|format", msg, re.I):
            return {"state": "not checked", "wording": "This file type cannot carry Content Credentials that the reader knows."}
        return {"state": "not checked", "wording": f"Content Credentials could not be read ({msg[:100]})."}
    am = j.get("active_manifest")
    man = (j.get("manifests") or {}).get(am) or {}
    sig = man.get("signature_info") or {}
    gen = man.get("claim_generator") or ", ".join(f"{g.get('name', '')} {g.get('version', '')}".strip() for g in man.get("claim_generator_info") or [] if isinstance(g, dict))
    acts, sources, agents = [], [], []
    for a in man.get("assertions") or []:
        if str(a.get("label", "")).startswith("c2pa.actions"):
            for x in (a.get("data") or {}).get("actions") or []:
                name = str(x.get("action", "")).replace("c2pa.", "")
                acts.append(ACTION.get(name, name.replace("_", " ")))
                ds = str(x.get("digitalSourceType") or "").rsplit("/", 1)[-1]
                if ds:
                    sources.append(ds)
                ag = x.get("softwareAgent")
                ag = ag.get("name") if isinstance(ag, dict) else ag
                if ag:
                    agents.append(str(ag)[:60])
    codes = [str(v.get("code")) for v in (j.get("validation_status") or []) if isinstance(v, dict) and v.get("code")]
    vr = (j.get("validation_results") or {}).get("activeManifest") or {}
    codes += [str(v.get("code")) for v in vr.get("failure") or [] if isinstance(v, dict) and v.get("code") and str(v.get("code")) not in codes]
    untrusted = any("untrusted" in c for c in codes)
    failed = [c for c in codes if "untrusted" not in c]
    ai = sorted({s for s in sources if s in AI_SOURCES})
    said = "; ".join(dict.fromkeys(acts)) or "no recorded actions"
    src_words = ", ".join(dict.fromkeys(SOURCE.get(s, s) for s in sources))
    if src_words:
        said += f" (source: {src_words})"
    signer = sig.get("common_name") or sig.get("issuer") or "an unnamed signer"
    if vstate.lower() == "invalid" or failed:
        state = "present, failing checks"
        wording = (f"Content Credentials are present but fail their checks ({', '.join(failed[:4]) or vstate}); the file may have been "
                   f"changed after signing. What they say is unconfirmed: {said}.")
    else:
        state = "present, intact"
        trust = ("the signer's certificate is on the C2PA trust list" if vstate.lower() == "trusted" and not untrusted else
                 "the signer's certificate is not on the C2PA trust list, so who signed it is not confirmed")
        wording = (f"Content Credentials are present and intact, signed by {signer}; {trust}. They say: {said}. "
                   "They show what the signing tool recorded, not that the content is true.")
    return {"state": state, "validation": vstate, "signer": signer, "issuer": sig.get("issuer"), "signed_at": sig.get("time"),
            "tool": gen or None, "actions": list(dict.fromkeys(acts)), "sources": list(dict.fromkeys(sources)), "software": list(dict.fromkeys(agents))[:5],
            "ai_made_says": bool(ai), "computer_made_says": any(x in MACHINE_SOURCES for x in sources), "codes": codes[:8], "wording": wording}


# ---------------------------------------------------------------- the whole look at one video

def look_video(video, outdir, pr, cap, detail="standard", opts=None, log=print):
    """Pick and describe the frames of one video. Returns {frames, pace, vision} or None to use the old picker."""
    import numpy as np
    vm = mode(opts, detail)
    dur = float(pr.get("duration") or 0)
    if vm == "off" or cap <= 0 or dur < 0.6:
        return None
    t0 = time.time()
    if not fetch("siglip2", log):
        return None
    opts = opts or {}
    shots_opt = str(opts.get("shots") or "auto").lower()
    q = None
    use_ai = shots_opt == "ai" or (shots_opt == "auto" and dur <= SHOTS_AI_MAX_S_INT8.get(detail, 450))
    if use_ai and not fetch("transnet", log):
        use_ai = False
    if use_ai:
        q = transnet_int8(log)
        use_ai = shots_opt == "ai" or dur <= (SHOTS_AI_MAX_S_INT8 if q else SHOTS_AI_MAX_S).get(detail, 180)
    limit = (SHOTS_AI_MAX_S_INT8 if q else SHOTS_AI_MAX_S).get(detail, 180)
    lo, hi = CANDIDATES.get(detail, CANDIDATES["standard"])
    max_c = lo if dur <= 120 else hi
    cand_fps = min(2.0, max_c / dur)
    shot_fps = 25 if use_ai else 5
    work = Path(outdir) / "_vis"
    small, cand = decode(video, work, cand_fps, shot_fps)
    times = np.array([min(k / cand_fps, max(dur - 0.05, 0)) for k in range(len(cand))], np.float32)
    t1 = time.time()
    cuts, curve = (cuts_ai(small, model=q) if use_ai else cuts_simple(small, shot_fps))
    cuts, shots = shots_from(cuts, dur)
    t2 = time.time()
    sg = Siglip()
    E = sg.images(cand)
    LV = label_vectors(sg)
    sg.free()
    t3 = time.time()
    sharp = sharpness(cand)
    bright = cand.astype(np.float32).mean(axis=(1, 2, 3))
    want = min(cap, max(6, min(12, int(dur / 2) + 1))) if dur > 2 else 1
    chosen, order = pick(E, times, sharp, bright, shots, cap, want)
    rows = labels_for(E[chosen], LV)
    frames = []
    for n, i in enumerate(chosen, 1):
        f = Path(outdir) / f"f{n:02d}.jpg"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{times[i]:.2f}", "-i", str(video), "-frames:v", "1", "-vf", "scale='min(960,iw)':-2",
                        "-q:v", "3", str(f)], capture_output=True, timeout=120)
        if not f.exists():
            continue
        prev = [j for j in chosen if times[j] < times[i]]
        nov = 1 - max((float(E[i] @ E[j]) for j in prev), default=0.0)
        s_no = next((s["n"] for s in shots if s["start"] <= times[i] < s["end"]), shots[-1]["n"])
        r = rows[n - 1]
        frames.append({"file": f.name, "t": round(float(times[i]), 1), "time": _ts(times[i]), "change": round(nov * 100, 1), "shot": s_no,
                       "kind": r["kind"]["label"], "framing": (r.get("framing") or {}).get("label"), "setting": r["setting"]["label"],
                       "_i": int(i)})
    mv = movement(cand, times, shots)
    st = style(cand[chosen]) if chosen else {}
    caps_n = 0
    t4 = time.time()
    if vm in ("full", "rich") and frames:
        ranked = [next(f for f in frames if f["_i"] == i) for i in order if any(f["_i"] == i for f in frames)]
        # screens, slides and documents are read by the text reader; captions go to camera-like frames first
        cam = [f for f in ranked if f["kind"] not in NOT_CAMERA]
        todo = (cam + [f for f in ranked if f["kind"] in NOT_CAMERA][:max(0, 3 - len(cam))])[:CAPTIONS.get(detail, 8)]
        got, _ = describe([Path(outdir) / f["file"] for f in todo], log)
        for f in todo:
            g = got.get(f["file"]) or {}
            if g.get("caption"):
                f.update({"caption": g["caption"], "objects": g["objects"], "people": g["people"]})
                caps_n += 1
    t5 = time.time()
    rich_n = 0
    if vm == "rich" and frames:
        ranked = [next(f for f in frames if f["_i"] == i) for i in order if any(f["_i"] == i for f in frames)]
        todo = ranked[:RICH.get(detail, 6)]   # screens too: the model reads short text
        got, _ = rich_describe([Path(outdir) / f["file"] for f in todo], log)
        for f in todo:
            if got.get(f["file"]):
                f["description"] = got[f["file"]]
                rich_n += 1
    t6 = time.time()
    for f in frames:
        f.pop("_i", None)
    n_cuts = len(cuts)
    pace = {"sampled_every_s": round(1 / cand_fps, 2), "strong_cuts": n_cuts, "cuts_per_min": round(n_cuts / dur * 60, 1) if dur else None,
            "shots": len(shots), "average_shot_s": round(dur / max(len(shots), 1), 1),
            "method": "TransNetV2 (AI shot finder)" if use_ai else "picture change (simple)"}
    bins = max(1, min(60, int(dur // 2) or 1))
    per_bin = [0] * bins
    for c in cuts:
        per_bin[min(bins - 1, int(c["t"] / dur * bins))] += 1
    people = [f["people"] for f in frames if f.get("people") is not None]
    vision = {"version": "1.9.0", "mode": vm, "duration": dur,
              "shot_finder": ("TransNetV2, 8-bit copy" if q else "TransNetV2") if use_ai else "simple picture-change count",
              "models": [LABEL["siglip2"]] + ([LABEL["transnet"]] if use_ai else []) + ([LABEL["florence2"]] if caps_n else []) + ([LABEL["smolvlm2"]] if rich_n else []),
              "shots_method": pace["method"], "cuts": cuts, "shots": shots, "cuts_per_bin": per_bin, "bin_s": round(dur / bins, 2),
              "candidates": len(cand), "picked": len(frames), "captioned": caps_n, "described": rich_n,
              "kind": shares(rows, "kind"), "framing": shares(rows, "framing"), "setting": shares(rows, "setting"),
              "style": st, "movement": mv, "people_max": max(people) if people else None,
              "seconds": {"decode": round(t1 - t0, 1), "cuts": round(t2 - t1, 1), "picture_model": round(t3 - t2, 1),
                          "captions": round(t5 - t4, 1), "descriptions": round(t6 - t5, 1), "total": round(time.time() - t0, 1)},
              "frames": frames}
    if not use_ai and shots_opt == "auto":
        vision["note"] = f"the AI shot finder is used on clips up to {limit / 60:g} minutes; this one used the simple picture-change count"
    np.savez_compressed(Path(outdir) / "vision_index.npz", vectors=E.astype(np.float16), times=times)
    (Path(outdir) / "vision.json").write_text(json.dumps(vision, ensure_ascii=False, indent=1), encoding="utf-8")
    shutil_rm(work)
    gc.collect()
    return {"frames": frames, "pace": pace, "vision": vision}


def summary(vi, sub):
    """The short form kept in study.json; the full one is vision.json beside the frames."""
    sty = vi.get("style") or {}
    return {"file": str(Path(sub) / "vision.json"), "search_index": str(Path(sub) / "vision_index.npz"), "shots_method": vi["shots_method"],
            "shots": len(vi["shots"]), "kind": vi["kind"][:4], "framing": vi["framing"][:4], "setting": vi["setting"][:3],
            "style": {k: sty.get(k) for k in ("brightness_word", "contrast_word", "colour_word", "warmth_word", "palette")},
            "movement": (vi.get("movement") or {}).get("shares"), "people_max": vi.get("people_max"), "captioned_frames": vi["captioned"],
            "candidates": vi["candidates"], "models": vi["models"], "seconds": vi["seconds"]["total"], "note": vi.get("note")}


def shutil_rm(p):
    import shutil
    shutil.rmtree(p, ignore_errors=True)


def look_images(paths, detail="standard", opts=None, log=print):
    """Labels, captions and objects for still pictures. Returns {name: {...}}."""
    import numpy as np
    from PIL import Image
    vm = mode(opts, detail)
    if vm == "off" or not paths:
        return {}
    paths = list(paths)[:CAPTIONS.get(detail, 8) + 4]
    out = {}
    if fetch("siglip2", log):
        sg = Siglip()
        arr = np.stack([np.asarray(Image.open(p).convert("RGB").resize((224, 224), Image.BILINEAR)) for p in paths])
        E = sg.images(arr)
        rows = labels_for(E, label_vectors(sg))
        sg.free()
        for p, r in zip(paths, rows):
            u = lambda c: (r[c]["label"] + (" (unsure)" if r[c]["margin"] < 0.01 else "")) if c in r else None
            out[Path(p).name] = {"kind": u("kind"), "framing": u("framing"), "setting": u("setting")}
        try:
            out["_style"] = style(arr)
        except Exception:
            pass
    if vm in ("full", "rich"):
        got, _ = describe(paths[:CAPTIONS.get(detail, 8)], log)
        for k, v in got.items():
            if v.get("caption"):
                out.setdefault(k, {}).update(v)
    return out


# ---------------------------------------------------------------- find the moment

def find_moment(folder, query, top=5):
    """Search a studied folder for a moment: picture match (SigLIP 2) plus words heard and read on screen."""
    import numpy as np
    folder = Path(folder)
    hits = []
    idx = sorted(folder.glob("frames/**/vision_index.npz"))
    if idx and have("siglip2"):
        sg = Siglip()
        q = sg.texts([f"a photo of {query}"], cache=False)[0]
        sg.free()
        for p in idx:
            z = np.load(p)
            V, T = z["vectors"].astype(np.float32), z["times"]
            s = V @ q
            vid = p.parent.name if p.parent.name.startswith("v") and p.parent.name[1:].isdigit() else "v1"
            for i in np.argsort(-s)[:top * 3]:
                hits.append({"video": vid, "t": round(float(T[i]), 1), "time": _ts(T[i]), "score": round(float(s[i]), 3), "why": "picture match"})
    words = [w for w in re.findall(r"\w+", query.lower()) if len(w) > 2]
    for ap in sorted(folder.glob("audio*.json")):
        try:
            a = json.loads(ap.read_text(encoding="utf-8"))
        except Exception:
            continue
        rows = [(x.get("start"), x.get("text"), "heard") for x in a.get("segments") or []] + [(x.get("start"), x.get("text"), "on screen") for x in a.get("ocr_lines") or []]
        for t, txt, how in rows:
            low = str(txt or "").lower()
            k = sum(1 for w in words if w in low)
            if words and k and t is not None:
                m = re.search(r"(\d+)$", ap.stem)
                hits.append({"video": f"v{m.group(1)}" if m else "v1", "t": round(float(t), 1), "time": _ts(t), "score": round(0.2 + 0.1 * k / len(words), 3),
                             "why": f"words {how}: {str(txt)[:90]}"})
    hits.sort(key=lambda h: -h["score"])
    out = []
    for h in hits:
        if all(not (h["video"] == o["video"] and abs(h["t"] - o["t"]) < 2.0) for o in out):
            out.append(h)
        if len(out) >= top:
            break
    return out


def doctor_rows():
    rows = []
    for k, m in MODELS.items():
        rows.append((LABEL[k], "ready" if have(k) else f"downloads on first use, about {m['mb']} MB", m["licence"]))
    try:
        import onnx  # noqa: F401
        q8 = "ready" if INT8.exists() else "made on first use from the TransNetV2 model (about 20 seconds)"
    except Exception:
        q8 = "not available: pip install onnx (the full-size shot finder is used, on clips up to 3 minutes)"
    rows.append(("TransNetV2 8-bit copy (2.5 times faster)", q8, "MIT, same as TransNetV2; made on this machine"))
    try:
        import c2pa  # noqa: F401
        rows.append(("Content Credentials reader (c2pa-python)", "ready", "MIT or Apache 2.0 (Content Authenticity Initiative)"))
    except Exception:
        rows.append(("Content Credentials reader (c2pa-python)", "not installed: pip install c2pa-python", "MIT or Apache 2.0"))
    return rows


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["neutral"]:
        print(neutral(" ".join(a[1:])))
    elif a[:1] == ["credentials"]:
        print(json.dumps(credentials(a[1]), indent=1, ensure_ascii=False))
    elif a[:1] == ["find"]:
        print(json.dumps(find_moment(a[1], " ".join(a[2:])), indent=1, ensure_ascii=False))
    else:
        print("usage: lens_vision.py neutral TEXT | credentials FILE | find FOLDER QUERY")
