<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT SAVE TOKEN symbol"></p>

# BVT SAVE TOKEN

<p align="center"><code>bvt-save-token</code> · version 1.0.0 · 1 skill · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

A Claude plugin that helps you use fewer tokens, so your usage limit lasts longer.

## What it does
- **Short replies:** the answer comes first, with no filler.
- **Diff-only code:** you get only the changed lines, not the whole file again.
- **Handoff notes:** a short note (200 words or less) you paste into a new chat, so Claude stops re-reading a long old chat.
- **Setup audit:** tells you which connectors, plugins and skills to turn off.

## Install

```text
/plugin install bvt-save-token --marketplace bitvault-developers/bvt-skills
```

Or download `bvt-save-token.zip` from the [`dist`](../../dist) folder and upload it where you add skills in Claude's settings.

## How to use it
Type one of these in any chat:

| Say this | What happens |
|---|---|
| `BVT SAVE TOKEN on` | Short replies and diff-only code for the rest of the chat |
| `BVT SAVE TOKEN off` | Normal replies again |
| `handoff` | Writes a note to paste into a new chat |
| `audit` | Lists what to turn off to save tokens |

## What to expect
- The biggest savings come from **handoffs** (starting fresh chats) and a **smaller setup** (fewer plugins and connectors switched on).
- Shorter replies save only a little, because most tokens are things Claude re-reads, not words it writes.

## Limits
- It can't change how Anthropic counts usage.
- It can't see a live token meter in chat.
- It can't turn other plugins off for you. You do that in settings.

## Tip
Keep only one copy switched on. If you also have the standalone BVT SAVE TOKEN skill, turn one of them off, because two copies load the same rules twice.

By the BitVault Founding Team · https://bitvault.club

<!-- bvt-docs:more:start -->
## The problem it solves

Long replies, whole files pasted back and very long chats use up a plan's limit quickly. Many users hit the limit in the middle of real work.

It exists because long chats get slow and expensive. Every new message makes Claude read the whole chat again. Short replies and a fresh chat with a good hand-off note keep the same work going for less.

## How it works, step by step

1. You say BVT SAVE TOKEN or BVT on.
2. Claude answers first and keeps replies short.
3. Code is shown as changed lines only.
4. Files and tool output are read in parts, not whole.
5. When the chat is long, 'handoff' writes a note for a new chat.
6. 'Audit' lists setup changes that save more.

## Use points

- Turn on with "BVT"
- Write a carry-forward note with "handoff"
- List setup changes that save usage with "audit"
- When to use it, from the skill: Use when the user says BVT SAVE TOKEN, save tokens, token saver, handoff, audit, or a chat gets long.
- As part of a bigger job: Start a long build with 'BVT on' and keep it on.
- As part of a bigger job: When the chat gets long, say 'handoff', open a new chat and paste the note.

## Help points

- Shows only the lines that changed in code.
- Reads the part of a file it needs, not all of it.
- Writes a note that carries the work into a fresh chat.
- Lists connectors, skills and settings you could switch off.
- Stretches a usage limit further.
- Stops you re-reading long replies.
- Makes moving to a new chat painless.
- Shows which connectors and skills cost tokens while idle.

## Benefit points

- Lower usage for the same work.
- Faster replies.
- Code changes that are easy to review.
- A clean hand-off note to continue in a new chat.
- An audit that finds settings and tools that waste tokens.
- Simple on and off switch.
- Works with every other skill.
- Keeps safety text in full.
- The same work with less usage, so limits last longer.
- Longer working sessions.
- Less to read.
- Lower cost on paid usage.
- Cleaner chats.
- More work per plan.
- Less waiting.
- Less scrolling.
- A habit that keeps chats lean.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Every Claude user, especially heavy users and teams

Typical users: Everyone who uses Claude a lot: developers, writers, students, teams on usage limits.

## Say to Claude

- “BVT SAVE TOKEN on.”
- “BVT on.”
- “Handoff.”
- “Audit my setup for token waste.”
- “BVT off, explain this in full.”
- “Give me only the diff.”

## What you get

- Short answers and diff-only code.
- A hand-off note.
- An audit list of setup changes.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Goal: give the same quality of answer while using fewer tokens.
- Most tokens are input, meaning things Claude re-reads on every message: the whole chat history, files, tool results, and the list of enabled skills and connectors. Shorter chats and smaller reads save the most. Shorter replies help, but only a little.

**Commands the user can say**

- "BVT SAVE TOKEN on" (or "token saver on"): follow the Reply rules for the rest of the chat.
- "BVT SAVE TOKEN off" (or "token saver off"): go back to normal replies.
- "handoff": read `references/handoff.md` and write the handoff note.
- "audit": read `references/audit.md` and run the setup audit.

**Reply rules (when on)**

- Give the answer first. Don't restate the question, don't add a preamble, and don't end with offers or a recap of what was just done.
- Keep prose short. Use at most 5 bullets unless the content really needs more.
- Code: send only what changed. Use a unified diff, or the full changed function with a one-line location note (for example "in src/app.js, replace fetchPrice()"). Reprint a whole file only if it is new, under about 40 lines, or the user asks. Put all edits in one message.
- Commands: put them in one code block. Add a comment only on a step that is risky.
- Never paste back content the user just gave.
- Explain only when asked. Add no extras nobody asked for.
- Use images or diagrams only when they explain something faster than words.
- Never cut safety warnings, errors, or anything the user must act on, even to save tokens.

**Read less (the input side)**

- Before reading a file, attachment, connector or web page, decide exactly which piece is needed and fetch only that: a line range, one function, or one search hit, not the whole thing.
- Don't re-read something already read in this chat unless it has changed.
- Prefer one targeted web search over many. Don't start Research unless asked.
- Don't load other skills "just in case".
- If a task is simple (a small edit or a quick lookup), tell the user once, in one line, that a smaller model or lower effort would do. The model can't be changed from inside the chat.

**When to suggest a new chat**

- Suggest a handoff and a new chat in one line, once, when any of these is true:
- the chat has moved to a different topic or project
- the chat has about 30 or more back-and-forth messages, or several big files or pastes
- earlier details are starting to get lost
- Why: every new message makes Claude re-read the whole chat, so a fresh chat with a short note is usually the biggest single saving.

**Limits (say these honestly if asked)**

- This skill can't change how Anthropic counts usage, can't see a live token meter in chat, and can't turn off other skills or connectors. The user has to do that.
- Shorter replies save only a little, because output is a small part of usage. Shorter chats and a slimmer setup save the most.

</details>

## Files that come with it

Reference guides and scripts in the skill's folder. Claude reads or runs them only when the task needs them.

- [`references/audit.md`](skills/bvt-save-token/references/audit.md): Setup audit
- [`references/handoff.md`](skills/bvt-save-token/references/handoff.md): Handoff note

## Works well with

- <img src="../../docs/icons/ponytail.svg" width="20" alt=""> [**Ponytail**](../bvt-skill-loaders/skills/ponytail) (`ponytail`): Ponytail (DietrichGebert/ponytail): lazy senior dev mode, the smallest change that fully solves the task, plus review, audit, debt and gain skills.
- <img src="../../docs/icons/task-observer.svg" width="20" alt=""> [**Task Observer (One Skill to Rule Them All)**](../bvt-skill-loaders/skills/task-observer) (`task-observer`): Notes user corrections, judgement calls and repeated workflows during multi-step work, then turns them into skill improvements or new-skill ideas.
- <img src="../../docs/icons/bvt-link-lens.svg" width="20" alt=""> [**BVT Link Lens**](../bvt-link-lens) (`bvt-link-lens`): Paste a link to any post, video, image or web page, or attach any file (PDF, Office, zip, voice note, film), and get a full PDF study: what it shows…

## Tips and common mistakes

- Use it from the first message of a long task.
- Paste the hand-off note as the first message of the new chat.
- Say 'BVT off' when you want a long explanation, then 'BVT on' again.
- Start a new chat for each new topic.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Will answers get worse?** They get shorter, not less correct. Ask for detail when you need it.
- **Does it work in every Claude app?** Yes, it is a working style, so it works wherever skills load.
- **How do I pause it?** Say 'BVT off'. 'BVT on' resumes it.
- **Does it hide errors?** No. Errors and safety warnings are always kept in full.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool it uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
