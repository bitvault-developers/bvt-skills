# Mirrors: copies of this repo on other platforms

GitHub is the home of BVT Skills. The workflow `.github/workflows/mirror.yml` copies the code to other platforms automatically, so the project stays online even if one platform goes down or blocks it.

- **Turn a platform on:** add its secret (and variable, if listed) in GitHub: **Settings → Secrets and variables → Actions**.
- **Turn it off:** delete the secret. A platform without its secret is skipped, never failed.
- **Run it now:** **Actions → mirror → Run workflow**. It also runs on every push and tag, and once a day.
- **Accounts:** use a team email (for example `dev@bitvault.club`) and the name *BitVault Founding Team* on every platform. Never use a personal phone, ID or account. Turn on 2FA everywhere.

| Platform | What it gets | GitHub secret | GitHub variable | Cost |
|---|---|---|---|---|
| GitLab.com | every branch and tag | `GITLAB_TOKEN` | `GITLAB_REPO` (optional) | Free |
| Bitbucket | every branch and tag | `BITBUCKET_TOKEN` | `BITBUCKET_REPO` (optional) | Free (1 GB) |
| Gitopia | main branch and tags | `GITOPIA_WALLET` | `GITOPIA_REMOTE` | 150 MB free, then $2/GB |
| Protocol.Land | releases (tags) only, stored forever | `PROTOCOL_LAND_WALLET` | `PROTOCOL_LAND_ORG_ID` (optional) | Pays in AR per upload |
| Radicle | main branch and tags, peer to peer | `RAD_PRIVATE_KEY`, `RAD_PUBLIC_KEY` | `RAD_RID` | Free |
| Software Heritage | public archive, on tags and daily | none | `MIRROR_SOFTWARE_HERITAGE=off` to stop | Free |

`GITLAB_REPO` and `BITBUCKET_REPO` default to `bitvault-developers/bvt-skills`. Set them only if the path there is different.

## GitLab.com

1. Sign up with the team email. Create the **public** group `bitvault-developers` and an **empty** project `bvt-skills` in it (no README).
2. Give the account the **Maintainer** role on the project, so it can push to the protected `main` branch.
3. **User settings → Access tokens → Add new token**: scope `write_repository`. GitLab tokens expire within about a year, so set a reminder to renew it.
4. Save the token as the GitHub secret `GITLAB_TOKEN`.

## Bitbucket

1. Sign up with the team email. Create the workspace `bitvault-developers` and an **empty** repository `bvt-skills`.
2. **Atlassian account settings → Security → API tokens → Create API token with scopes**, choose Bitbucket, and tick `read:repository:bitbucket` and `write:repository:bitbucket`. (Bitbucket app passwords are being retired; use an API token.)
3. Save the token as the GitHub secret `BITBUCKET_TOKEN`.
4. Keep big files out: the free plan stops at 1 GB.

## Gitopia

1. Make a new wallet used **only** for publishing, and fund it with a little LORE for fees.
2. Create the repository `bvt-skills` on gitopia.com. Its remote address looks like `gitopia://<wallet-address>/bvt-skills`; save that as the GitHub variable `GITOPIA_REMOTE`.
3. Save the wallet file contents as the GitHub secret `GITOPIA_WALLET`.
4. The workflow builds Gitopia's git helper from its source code at a fixed version (v2.1.1) instead of running an install script from the internet.

## Protocol.Land

1. Make an Arweave wallet used **only** for publishing, and put a small amount of AR in it.
2. Export its key file (JWK) and save the whole file as the GitHub secret `PROTOCOL_LAND_WALLET`.
3. It runs on tags and manual runs only, because every upload is paid and permanent.

## Radicle

Radicle has no accounts. A key is the identity, so no name or email is needed. Do this once in WSL:

```bash
# 1. Install Radicle and create the main BitVault identity
curl -sSf https://radicle.xyz/install | sh
rad auth --alias bitvault

# 2. Publish the repo (inside your clone of bvt-skills)
rad init --name bvt-skills --description "Free Claude skills and plugins by BitVault" --default-branch main --public
rad inspect            # prints the RID, for example rad:z3abc...  -> GitHub variable RAD_RID

# 3. Make a separate key for the mirror robot (empty passphrase)
export RAD_HOME="$HOME/.radicle-mirror-bot" RAD_PASSPHRASE=""
rad auth --alias bitvault-mirror-bot --stdin < /dev/null
BOT=$(rad self --did)
base64 -w0 < "$RAD_HOME/keys/radicle"     # -> GitHub secret RAD_PRIVATE_KEY
base64 -w0 < "$RAD_HOME/keys/radicle.pub" # -> GitHub secret RAD_PUBLIC_KEY
unset RAD_HOME RAD_PASSPHRASE

# 4. Allow the robot to update the repo, then share the change
rad id update --title "Add mirror bot" --description "GitHub Actions mirror" --delegate "$BOT" --threshold 1
rad sync --announce
```

Keep a backup of `~/.radicle` and `~/.radicle-mirror-bot`; GitHub secrets cannot be read back. The robot key can update this repo, so treat it like a password. The Radicle step is allowed to fail without stopping the other mirrors, because the network can be slow.

## Platforms that copy by themselves (no secret needed)

- **SourceForge:** create the project, then use its **GitHub Importer** and turn on release sync (**Admin → Tools → Files**). Every GitHub Release is copied automatically.
- **Own Forgejo (git.bitvault.club):** **New migration → GitHub → This repository will be a mirror**. It pulls changes every few hours.

## Never use

- **Codeberg** and **SourceHut**: they ban cryptocurrency projects.
- **Gitee, GitCode and Russian forges**: they need a Chinese phone or Russian national ID.
