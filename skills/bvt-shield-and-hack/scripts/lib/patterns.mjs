// BVT SHIELD & HACK - risky code patterns shared by config-audit and the edit hook.
// [rule, area, severity, status, regex, title, fix, refs]
export const CODE_PATTERNS = [
  // [rule, area, severity, status, regex, title, fix, refs, fileFilter]
  ['electron/node-integration', 'Platform', 'high', 'confirmed', /nodeIntegration\s*:\s*true/g, 'Electron window has nodeIntegration on (web content can run system code)', 'Set nodeIntegration:false and expose a tiny, validated API through a preload script.', ['control 89']],
  ['electron/context-isolation', 'Platform', 'high', 'confirmed', /contextIsolation\s*:\s*false/g, 'Electron contextIsolation is off', 'Set contextIsolation:true.', ['control 89']],
  ['electron/sandbox-off', 'Platform', 'medium', 'confirmed', /(?:sandbox|webSecurity)\s*:\s*false/g, 'Electron sandbox/webSecurity disabled', 'Remove the override.', ['control 89']],
  ['xss/dangerous-html', 'Inputs', 'medium', 'suspected', /dangerouslySetInnerHTML\s*=\s*\{\{\s*__html\s*:\s*(?!DOMPurify|sanitize|purify)/g, 'Raw HTML injected into the page without a sanitizer', 'Render as text, or sanitize with DOMPurify first.', ['step 7', 'CWE-79']],
  ['xss/inner-html', 'Inputs', 'medium', 'suspected', /\.(?:innerHTML|outerHTML)\s*=\s*(?!['"`]\s*['"`]|['"`]<[^$+]*['"`]\s*;)/g, 'innerHTML set from a variable', 'Use textContent or sanitize.', ['step 7', 'CWE-79']],
  ['inject/eval', 'Inputs', 'high', 'suspected', /(?<![\w.])(?:eval|new\s+Function)\s*\((?!\s*['"`][^'"`$]*['"`]\s*\))/g, 'eval / new Function on dynamic input', 'Remove; parse data with JSON.parse or a real parser.', ['CWE-95']],
  ['inject/sql-template', 'Inputs', 'high', 'suspected', /(?:query|execute|raw|\$queryRawUnsafe|\$executeRawUnsafe|prepare)\s*\(\s*`[^`]*\b(?:select|insert|update|delete)\b[^`]*\$\{/gi, 'SQL built by pasting variables into the query text', 'Use parameterized queries ($1, ?) or the ORM query builder.', ['step 10', 'CWE-89']],
  ['inject/sql-concat', 'Inputs', 'high', 'suspected', /["'`]\s*(?:select|insert|update|delete)\b[^"'`\n]*["'`]\s*\+\s*(?:req\.|request\.|params|query|body|\w+Id\b)/gi, 'SQL built by string concatenation with request data', 'Use parameterized queries.', ['step 10', 'CWE-89']],
  ['inject/py-sql-fstring', 'Inputs', 'high', 'suspected', /execute\s*\(\s*f["'][^"']*\b(?:select|insert|update|delete)\b[^"']*\{/gi, 'SQL built with a Python f-string', 'Pass parameters separately: cursor.execute(sql, params).', ['step 10', 'CWE-89']],
  ['inject/command', 'Inputs', 'high', 'suspected', /(?:exec|execSync)\s*\(\s*(?:`[^`]*\$\{|[^)]*\+\s*(?:req\.|request\.|params|query|body))/g, 'Shell command built from variables', 'Use execFile/spawn with an argument array; never pass user input to a shell.', ['CWE-78']],
  ['cors/wildcard-credentials', 'Network', 'high', 'suspected', /origin\s*:\s*(?:true|['"]\*['"])[\s\S]{0,120}credentials\s*:\s*true|credentials\s*:\s*true[\s\S]{0,120}origin\s*:\s*(?:true|['"]\*['"])/g, 'CORS allows any website to send credentialed requests', 'List exact allowed origins.', ['step 13', 'CWE-942']],
  ['cors/py-wildcard', 'Network', 'medium', 'suspected', /allow_origins\s*=\s*\[\s*["']\*["']\s*\]/g, 'CORS allows every origin', 'List exact origins.', ['step 13']],
  ['auth/jwt-decode-only', 'Auth', 'high', 'suspected', /jwt\.decode\s*\(|jwtDecode\s*\(|jwt_decode\s*\(/g, 'JWT decoded without verifying its signature (check this is not used for authorisation)', 'Verify with the key and pin algorithm, audience, issuer and expiry.', ['control 23', 'CWE-347']],
  ['auth/jwt-none', 'Auth', 'critical', 'confirmed', /algorithms?\s*[:=]\s*\[?\s*["']none["']/gi, 'JWT "none" algorithm accepted', 'Pin a real algorithm (RS256/ES256/EdDSA or HS256 with a strong secret).', ['control 23']],
  ['auth/token-localstorage', 'Auth', 'medium', 'suspected', /localStorage\.setItem\s*\(\s*["'`][^"'`]*(?:token|jwt|session|auth)[^"'`]*["'`]/gi, 'Login token stored in localStorage (any injected script can steal it)', 'Use an HttpOnly, Secure, SameSite cookie set by the server.', ['step 15', 'CWE-922']],
  ['crypto/weak-random', 'Auth', 'medium', 'suspected', /(?:token|secret|otp|code|password|nonce|sessionId|resetLink)\w*\s*[:=][^;\n]*Math\.random\s*\(/gi, 'Security value made with Math.random (predictable)', 'Use crypto.randomBytes / crypto.getRandomValues / secrets.token_urlsafe.', ['CWE-338']],
  ['crypto/weak-hash', 'Auth', 'high', 'suspected', /(?:createHash\s*\(\s*["'](?:md5|sha1)["']\)|hashlib\.(?:md5|sha1)\s*\()[^\n]{0,80}pass/gi, 'Password hashed with MD5/SHA-1', 'Use Argon2id (or bcrypt/scrypt) through a maintained library, or a managed auth provider.', ['step 5', 'CWE-916']],
  ['tls/verify-off', 'Network', 'high', 'confirmed', /rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*["']?0|verify\s*=\s*False/g, 'TLS certificate checking is turned off', 'Remove the override; fix the certificate instead.', ['step 4', 'CWE-295']],
  ['debug/on', 'Files', 'medium', 'suspected', /^\s*DEBUG\s*=\s*True\s*$|app\.run\([^)]*debug\s*=\s*True/gm, 'Debug mode enabled', 'Drive it from an env var that is false in production.', ['step 20', 'CWE-489']],
  ['deser/unsafe', 'Inputs', 'high', 'suspected', /pickle\.loads?\s*\(|yaml\.load\s*\((?![^)]*SafeLoader)|node-serialize|unserialize\s*\(/g, 'Unsafe deserialisation of data', 'Use JSON or yaml.safe_load.', ['CWE-502']],
  ['auth/default-creds', 'Auth', 'high', 'suspected', /(?:password|passwd|pwd)\s*[:=]=?\s*["'](?:admin|password|123456|changeme|root)["']/gi, 'Default or hard-coded password', 'Remove; create accounts with strong unique passwords at setup time.', ['CWE-798']],
  ['pay/client-price', 'Payments', 'high', 'suspected', /(?:amount|price|total|unit_amount)\s*:\s*(?:req\.body|body|request\.json\(\)|input|data)\.(?:amount|price|total)/g, 'Payment amount taken from the browser request', 'Look the price up on the server from the product ID.', ['step 19', 'CWE-345']],
  ['ssrf/user-url', 'Network', 'medium', 'suspected', /(?:fetch|axios\.get|axios|got|request|urlopen|requests\.get)\s*\(\s*(?:req\.(?:query|body|params)\.\w+|request\.(?:args|json|form)\b[^)]*|searchParams\.get\([^)]*\))/g, 'Server fetches a URL supplied by the user (SSRF risk)', 'Allow-list hosts; block private/loopback/metadata addresses after DNS resolution.', ['control 62', 'CWE-918']],
  ['ai/key-in-client', 'AI', 'critical', 'suspected', /dangerouslyAllowBrowser\s*:\s*true/g, 'AI provider SDK used in the browser (your model key is public)', 'Call the model from your server and give each user a quota.', ['control 20', 'LLM10']],
  ['web3/unlimited-approve', 'Platform', 'medium', 'suspected', /approve\s*\([^)]*(?:MaxUint256|maxUint256|ethers\.constants\.MaxUint256|2n?\s*\*\*\s*256n?\s*-\s*1n?)/g, 'Unlimited token approval requested by default', 'Ask for the exact amount needed; offer unlimited only as an explicit user choice.', ['control 93']],
  ['web3/tx-origin', 'Platform', 'high', 'suspected', /tx\.origin\s*==/g, 'Solidity authorisation by tx.origin', 'Use msg.sender.', ['control 95']],
  ['web3/blind-sign', 'Platform', 'medium', 'suspected', /eth_sign["'`]|personal_sign["'`][\s\S]{0,200}0x[0-9a-f]{40,}/gi, 'Raw hash signing (user cannot see what they sign)', 'Use EIP-712 typed data with a clear, human-readable message.', ['control 92']],
];
export const CODE_EXT = /\.(m?[jt]sx?|cjs|py|sol|vue|svelte|rb|php|go)$/;
export function scanCode(t, max = 5) {
  const hits = [];
  for (const [rule, area, severity, status, re, title, fix, refs] of CODE_PATTERNS) {
    re.lastIndex = 0; let m, n = 0;
    while ((m = re.exec(t)) && n++ < max) hits.push({ rule, area, severity, status, title, fix, refs, line: t.slice(0, m.index).split('\n').length, evidence: t.slice(m.index, m.index + 110).replace(/\s+/g, ' ') });
  }
  return hits;
}
