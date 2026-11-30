# Platforms and routes

Tested on 29 November 2026. Sites change often: trust `lens.py fetch` output and its `next` message over this table.

| Platform | Direct route from a cloud server | Use the browser for | Not possible |
|---|---|---|---|
| TikTok video | Works: video, details, counts | Photo-mode slides if missing, comments | Private accounts |
| Facebook reel, video, post | Works: video, details | Photo albums, comments | Private groups, friends-only posts |
| X post with video | Works: video, details, platform captions | Image-only posts, threads, replies | Protected accounts |
| LinkedIn post with video | Works: video, details | Document posts, comments | Connections-only posts |
| Instagram reel, post | Sometimes limited (429). The engine retries once; page tags still give caption, counts and cover | Frames when limited, carousels, comments | Private accounts, Close Friends |
| YouTube video, Shorts | On cloud servers YouTube often asks for a sign-in for everything; the title, channel and thumbnail still come from YouTube's own embed details (oEmbed). On the user's own computer, details, comments, chapters, captions and the video usually work | Frames | Members-only, private, age-gated without the user's sign-in |
| Bluesky | Official public API: text, pictures, alt text, counts, top replies, quoted post | Rarely needed | Posts from accounts that hide from logged-out users |
| Mastodon | The instance's public status API: text, pictures, video, alt text, counts | Rarely needed | Followers-only posts |
| Telegram public channel post | Public embed page: text, views, date, pictures, small videos | Large videos, comments | Private channels and groups |
| Threads | Page tags: text and cover | Carousels, replies | Private profiles |
| Reddit | Refused since May 2026 | Everything | Private communities |
| Pinterest, Snapchat Spotlight, Vimeo, Twitch clips | Usually works through yt-dlp or gallery-dl; not re-tested | When the direct route fails | Private or password-protected items |
| ShareChat, Moj, Josh | Best effort through page tags and yt-dlp; not re-tested | Most media | - |
| WhatsApp Channel | Page tags give only the channel's name, description and follower count | The update itself, in the user's own WhatsApp Web | Chats, groups, Status, communities: no public link |

## When the direct route is refused

1. Follow the `next` message from `fetch`.
2. Browser route (`browser-route.md`).
3. Run the engine on the user's own computer, where a home connection is usually accepted.
4. Ask the user to attach the video, image or a screen recording.

Do not use proxies, cookie exports, CAPTCHA solvers or other people's accounts. Paid scraping services are the user's choice and responsibility: use one only if the user has connected it and asks for it.

## Optional keys (only if the user sets them up and asks)

Official APIs can add counts and comments with the user's own key: YouTube Data API v3, X API (paid per post read). The engine does not need them and does not store keys.


## YouTube: what is and is not allowed

- Allowed: YouTube's embed details (title, channel, thumbnail); the user's own browser through the browser route; the user's own computer; for the user's own videos, a download from YouTube Studio or captions through the YouTube Data API v3 with their own sign-in (captions of other people's videos cannot be downloaded through the API: it needs edit rights on the video); a file or transcript the user attaches.
- Not allowed, never suggested: exported browser cookies, proxy rotation or any trick to get past "Sign in to confirm you're not a bot", generating access tokens to imitate a browser, or scraping caption files of videos the user does not own.
