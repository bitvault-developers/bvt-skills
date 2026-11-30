# Report guide

Write `lens-work/report.json`, then build the PDF. Write in the user's language. Keep sentences short and plain.

## File format

```json
{
 "title": "Short title of the post", "language": "en", "date": "Studied 5 Jan 2027",
 "source": {"platform": "Instagram", "kind": "reel", "url": "https://..."},
 "facts": {"Posted by": "Name (@handle)", "Posted on": "...", "Length": "0:42 · upright video", "Views": "...", "Likes": "...", "Comments": "...", "Sound": "..."},
 "cover_frame": "f03.jpg", "alt_text": "One sentence that describes the cover picture",
 "summary": "Three to five sentences: what the post is and its point.",
 "glance": [{"label": "Format", "value": "Talking head with captions"}, {"label": "Hook", "value": "Question on screen in the first second"},
            {"label": "Language", "value": "Hindi with English words"}, {"label": "Ad label", "value": "None found"}],
 "sections": [
  {"heading": "What you see", "text": "Paragraphs.\n\nBlank line between them."},
  {"heading": "What you hear", "bullets": ["..."]},
  {"heading": "Caption, hashtags and mentions", "text": "...", "tags": ["#tag"]},
  {"heading": "Reach on the day of the study", "table": {"cols": ["Measure", "Count"], "rows": [["Views", "..."]]}},
  {"heading": "Things to verify", "bullets": ["..."], "links": [{"label": "Google Lens", "url": "https://..."}]}
 ],
 "timeline_after": 1,
 "timeline": [{"time": "0:00 – 0:04", "frame": "f01.jpg", "seen": "...", "heard": "...", "text": "text on screen", "note": "..."}],
 "gallery": [{"frame": "i01.jpg", "caption": "Slide 1: ...", "alt": "..."}],
 "show_frames": ["f01.jpg", "f03.jpg", "i01.jpg"],
 "limits": ["How it was read, what could not be read, how many frames were looked at."]
}
```

- Only frames named in `show_frames` are printed. Follow the picture rule in SKILL.md.
- `timeline_after` is how many sections come before the timeline. Use `timeline` for videos and `gallery` for image posts.
- `glance` is four to eight short cards under the summary.
- A section can have `text`, `bullets`, `tags`, `table` and `links` together.
- A section picture: `"image": "<frame file>"` with `"image_alt"` (what it shows), optional `"image_caption"` (one line under it) and optional `"image_width"`: `small`, `third`, `half`, `medium`, `large`, `full` (default) or a percent such as `60`. Use `half` or `third` for tall phone screenshots and small crops so they do not fill a page.
- For a report in another language, also set the fixed labels: `summary_label`, `timeline_heading`, `gallery_heading`, `limits_heading`, `footer`, and `timeline_labels` (`{"seen": "...", "heard": "...", "text": "...", "note": "..."}`).
- On YouTube, timeline times become links that open the video at that moment.

## Sections to cover

Leave out only what the post does not have.

1. **What you see.** People as described (never named from a face), place, objects, colours, action, camera and framing.
2. **What you hear.** From `audio.json`: the languages heard with their confidence, who speaks how much (Speaker 1, Speaker 2), retold speech with times and a few short original quotes with their meaning, the sound timeline (put the sound picture in a section with `"image"`), sung parts noted but never written out, the track name only if the platform gives one, and speaking speed. Follow `listening-guide.md`.
3. **Hook and structure.** What the first three seconds show, say and write on screen (use the hook sheet). The pattern: problem then solution, list, story, tutorial, reaction, before and after. Cuts per minute, the call to action, and how it ends.
4. **Format.** Talking head, voice-over with footage, skit, duet or remix, slideshow or carousel, meme template, product demo, clip from a longer video.
5. **Text on screen.** Captions, titles, stickers and watermarks, quoted briefly, with times.
6. **Caption, hashtags, mentions and links.** Length, key words, hashtag mix, who is tagged, what the links point to (do not open them).
7. **Scene by scene** (`timeline`). One row for each part of the video.
8. **Style and editing.** Shape (upright or wide), pace, transitions, captions, effects, colour, sound design.
9. **Message, purpose and audience.** What it wants the viewer to think or do, and who it is made for. Mark this as your reading.
10. **Reach.** The counts, and one simple rate with its formula shown, for example "likes + comments + shares per 100 views". Do not call a number good or bad unless the user gives a benchmark.
11. **Comment themes.** Main themes, questions and objections from the comments you could read. No usernames. Say how many comments you read.
12. **Ad label check.** See below.
13. **Things to verify.** See below.
14. **Accessibility description.** A short alt text (about 125 characters) and a longer description of the post that a person who cannot see it could follow: what matters, in order, in the present tense, without guessing feelings or motives.
15. **Why it works, and what to learn.** Practical points. For "recreate this" requests, give a shot list and an outline in new words; do not copy the script or the music.
16. **How this was read, and its limits** (`limits`). The route used for each kind of fact (official API, direct fetch, page tags, browser, attached file), how many frames and comments were read, what could not be read, and how sure you are.

## Ad label check

Report what is visible. Do not give a legal verdict.

- `disclosure_labels` in fetch.json lists labels the engine found in the caption. Also look for a label on the video itself and for the platform's own "Paid partnership" tag.
- Labels that count in India (ASCI): Advertisement, Ad, Sponsored, Collaboration, Partnership, Employee, Free gift, Affiliate. The US (FTC) and UK (ASA) expect similar clear words such as #ad.
- Write one of: "Label found: <which and where>", "No label found, and nothing suggests a paid post", or "No label found, but the post looks promotional (say why: discount code, product link, brand tag)".
- For health or money advice, note whether the speaker states a qualification.
- If the account presents a computer-made character, note whether it says so.

## Things to verify

List, do not judge:

- Each factual claim the post makes, in one line, marked "not checked".
- The upload date, and any date or event the post refers to.
- Signs that it is a repost or an edit: another account's watermark, crop marks, mismatched captions, a platform label such as "AI-generated" or "Altered".
- Add `links` from `image_search` in fetch.json when present (Google Lens, TinEye, Yandex) so the user can look for earlier copies of the cover picture themselves.
- Say plainly that you cannot tell whether a picture or video is AI-made from looking at it.
