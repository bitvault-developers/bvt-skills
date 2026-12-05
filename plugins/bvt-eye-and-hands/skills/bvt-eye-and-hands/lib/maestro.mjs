// Flow JSON -> Maestro YAML, so the same journey can drive the React Native / Expo app on a phone or emulator.
// Maestro finds elements by visible text or by id (testID). Web-only steps become comments.
const qy = (s) => JSON.stringify(String(s)); // a JSON string is also a valid YAML string
const env = (v) => String(v ?? '').replace(/\$\{(ENV|VAR):([A-Za-z0-9_]+)\}/g, '${$2}').replace(/\$\{TOTP:([A-Za-z0-9_]+)\}/g, '${OTP}').replace(/\$\{MAIL(CODE|LINK):([A-Za-z0-9_]+)\}/g, '${MAIL_$1}');

function tgt(t) {
  if (typeof t === 'string') return { text: t };
  if (t.testId) return { id: t.testId }; if (t.css && /^#[\w-]+$/.test(t.css)) return { id: t.css.slice(1) };
  const text = t.name ?? t.label ?? t.placeholder ?? t.text ?? t.title ?? t.alt; return text ? { text } : null;
}
const sel = (t) => { const s = tgt(t); if (!s) return null; return s.id ? `\n    id: ${qy(s.id)}` : ` ${qy(s.text)}`; };

export function toMaestro(flow, { appId } = {}) {
  const L = [`# Made by BVT EYE & HANDS from the flow "${flow.name}". Not run here: check it on a device or emulator with Maestro.`,
    '# Run: maestro test this-file.yaml -e TEST_EMAIL=... -e TEST_PASSWORD=...   (${OTP} and ${MAIL_CODE} values must be passed the same way)', `appId: ${appId || flow.appId || 'com.example.app'}`, '---', '- launchApp'];
  let skipped = 0; const steps = flow.actors ? flow.steps.filter((s) => !s.as || s.as === Object.keys(flow.actors)[0]) : flow.steps;
  for (const st of steps) {
    if (st.note) L.push(`# ${st.note}`); let s;
    if (st.goto !== undefined) { const u = env(st.goto); if (/^[a-z][\w+.-]*:\/\//i.test(u) && !/^https?:/i.test(u)) L.push(`- openLink: ${qy(u)}`); else { L.push(`# web page step, not used in the app: goto ${u}`); skipped++; } continue; }
    if ((s = st.click && sel(st.click)) || (s = st.check && sel(st.check)) || (s = st.uncheck && sel(st.uncheck))) { L.push(`- tapOn:${s}`); continue; }
    if (st.dblclick && (s = sel(st.dblclick))) { L.push(`- doubleTapOn:${s}`); continue; }
    if ((st.fill || st.type) && (s = sel(st.fill || st.type))) { L.push(`- tapOn:${s}`, '- eraseText', `- inputText: ${qy(env(st.value))}`); continue; }
    if (st.press) { const k = { Enter: 'Enter', Backspace: 'Backspace', Tab: 'Tab' }[st.press]; if (k) L.push(`- pressKey: ${k}`); else { L.push(`# key not converted: ${st.press}`); skipped++; } continue; }
    if (st.back) { L.push('- back'); continue; }
    if (st.expectVisible && (s = sel(st.expectVisible))) { L.push(`- assertVisible:${s}`); continue; }
    if (st.waitFor && (s = sel(st.waitFor))) { L.push('- extendedWaitUntil:', `    visible:${s.startsWith('\n') ? s.replace(/\n {4}/g, '\n      ') : s}`, '    timeout: 10000'); continue; }
    if (st.expectHidden && (s = sel(st.expectHidden))) { L.push(`- assertNotVisible:${s}`); continue; }
    if (st.expectText) { L.push(`- assertVisible: ${qy(env(st.text))}`); continue; }
    if (st.screenshot) { L.push(`- takeScreenshot: ${qy(st.screenshot)}`); continue; }
    if (st.wait) { L.push('- waitForAnimationToEnd'); continue; }
    if (Object.keys(st).every((k) => k === 'note' || k === 'as')) continue;
    L.push(`# not converted (web only): ${JSON.stringify(st)}`); skipped++;
  }
  return { yaml: L.join('\n') + '\n', skipped, actorsDropped: flow.actors ? Object.keys(flow.actors).length - 1 : 0 };
}
