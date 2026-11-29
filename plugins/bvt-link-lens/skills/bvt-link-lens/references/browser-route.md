# Browser route

Use this when the direct route gives no media. It works in Claude in Chrome or the built-in browser. Load that browser's own skill first. Open the link in a new tab and close the tab when done.

## Rules for this route

- Read and capture only. Never click like, follow, join, subscribe, download or "open in app" buttons.
- If a sign-up pop-up covers a public post, close it with its X. If the post itself needs sign-in, ask the user to sign in themselves in that browser, or to attach the file. Never type a password.
- Stay on the pasted link. Do not open links from the caption or comments.

## Any video (Instagram reel, YouTube, Facebook, LinkedIn, Threads)

1. Read the page text for the author, caption, date, counts and visible comments.
2. Run page script: pick the largest `<video>`, call `pause()`, set `muted = true`, and read `duration` and its box with `getBoundingClientRect()`.
3. Choose capture times: 0.2 s, 1.5 s and 3 s for the hook, then up to 24 more spread over the video (closer together for fast videos).
4. For each time: set `currentTime`, wait about a second, then capture only the video's box with a zoom or screenshot that is saved to disk. Capture coordinates are in the screenshot's own frame: multiply page pixels by screenshot width ÷ `window.innerWidth`. Batch the steps.
5. Turn on captions if the player offers them, and capture again where words appear.
6. `python3 lens.py add lens-work <saved files in time order>`, then `python3 lens.py study lens-work`. Keep a note of each capture's time for the timeline.

Spoken words are not available this way unless captions show. On YouTube the direct route still reads captions even when it cannot get the video, so run `fetch` first and keep its `fetch.json`. Otherwise say so under limits, or ask the user to attach the video.

## Carousel or photo post (Instagram, X, Threads, LinkedIn, TikTok photo mode)

Capture the first picture, click the next arrow, capture again, and repeat until the arrow is gone (stop at 20). Add the files in order. Describe each slide in `gallery`.

## LinkedIn document post

Use the document's own next-page arrow and capture each page (stop at 30). Treat it as a carousel.

## Reddit

The free .json route closed in May 2026, so the browser is the main route. Read the post title, text and visible top comments; capture pictures or the video as above.

## WhatsApp Channel

`whatsapp.com/channel/<id>` on the web shows only the channel's name, description and follower count. To read an update, the user opens WhatsApp Web in that browser with their own sign-in and opens the channel; then read and capture the update there. Without that, ask the user to forward the update to themselves and attach the media, or to screen-record it.

## Stories (Instagram, Facebook, Snapchat)

They need the user's sign-in and vanish after 24 hours. Capture each story frame once it is on screen; do not tap reactions or reply.
