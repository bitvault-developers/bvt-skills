#!/usr/bin/env node
// PreToolUse(Read|Grep|Glob): keep secret files out of the AI conversation (and so out of logs and prompts).
import path from 'node:path';
import { guard, decide } from './_hook.mjs';

await guard('PreToolUse', false, async (input, cfg) => {
  const ti = input.tool_input || {}; const p = String(ti.file_path || ti.path || ''); if (!p) return;
  if ((cfg.allowReadPaths || []).some(a => p.includes(a))) return;
  const base = path.basename(p); const norm = p.replace(/\\/g, '/');
  const secret = (/^\.env(\.|$)/.test(base) && !/\.(example|sample|template|dist)$/.test(base)) || /^id_(rsa|ed25519|ecdsa|dsa)$/.test(base) || /\.(pem|p12|pfx|keystore|jks)$/.test(base) && !/\.pub\.pem$|cert|chain|ca\b/i.test(base)
    || /\/\.ssh\/(?!.*\.pub$|known_hosts|config$)/.test(norm) || /\/\.aws\/credentials$/.test(norm) || /\/\.gnupg\//.test(norm) || /\.netrc$/.test(base) || /serviceAccount[\w-]*\.json$|firebase-adminsdk[\w-]*\.json$/.test(base) || /wallet\.dat$|\/keystore\/UTC--/.test(norm) || /\/\.claude\/\.credentials/.test(norm);
  if (input.tool_name === 'Read' && secret) decide('PreToolUse', cfg, { block: [`"${base}" holds secrets. Reading it would copy them into the AI conversation. To see variable NAMES only: node <skill>/scripts/secret-scan.mjs --env-names ${base}. If you really need it, a person can add the path to allowReadPaths in .shieldhack/config.json.`] });
});
