# Claude account sync

This folder links the BitVault Claude account to this repo, so the BVT DEVELOPER CHECKLIST dashboard can show which skills and plugins are new, which need an update, and which are up to date.

## Files

| File | What it is |
|---|---|
| `claude-account.json` | The latest comparison. Written by `tools/claude-sync/claude_sync.py`. The dashboard reads it from GitHub. |
| `name-map.json` | Names that differ between Claude and GitHub: aliases, old names that were replaced, and skills that stay private (with the reason). Its `reviewed` list holds Claude copies that were compared by hand and differ from the GitHub copy only in private names, so they count as in sync until they change again. |

## Statuses

| Status | Meaning | What to do |
|---|---|---|
| `in_sync` | Claude and GitHub match. | Nothing. |
| `new` | In Claude, not on GitHub yet. | Check it, clean it, publish it. |
| `github_newer` | GitHub has newer changes than the copy Claude loads. | Save the updated skill card in Claude, or re-upload the plugin. |
| `claude_newer` | Claude has changes GitHub does not have. | Copy the change to GitHub. |
| `pin_differs` | A loader in Claude points at a different commit than the repo copy. | Update the pin. |
| `old_name` | An old name of a skill that was renamed. | Remove it from Claude. |
| `alias` | A second name for a skill that is already on GitHub. | Nothing, or remove the duplicate. |
| `private` | Kept out of the public repo on purpose. | Nothing. |

## Run it

Inside a Claude session that has the account's skills synced:

```bash
python3 tools/claude-sync/claude_sync.py          # write sync/claude-account.json
python3 tools/claude-sync/claude_sync.py --check  # print only
python3 tools/claude-sync/claude_sync.py --publish  # also publish new bvt-* skills
```

It never changes skills, plugins or account settings in Claude.

`--publish` turns each new `bvt-*` skill from the account into its own plugin here (folder, plugin.json, README, icon, marketplace entry, `dist` zip, README row, changelog line). It never overwrites a skill that is already on GitHub. Each skill must first pass a privacy and secret check: personal emails, public server IPs, keys and tokens, `.env` and key files, big or unknown binary files, and private words. Private words are read from the `BVT_PRIVATE_WORDS` environment variable (comma separated) or `~/.config/bvt/private-words.txt`, never from this repo. A skill that fails stays out, and the reasons go into `publishBlocked` in the sync file. Anthropic's built-in skills and other companies' plugins are only counted, never named.

## Automatic

A daily scheduled task (9:36 India time) runs the script read-only in the Claude account and sends the owner a short report, with ready skill cards for loaders that need a new pin. It never pushes, publishes or changes anything. The file in this folder is refreshed when the owner asks for it.

Fixes inside Claude still need the owner to save them there: the account's synced skill files are read-only.
