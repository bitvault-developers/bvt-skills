// Flow JSON -> WebdriverIO spec. Target "tauri" drives a Tauri desktop app through tauri-driver;
// target "web" drives a website. Playwright-only steps (fake API, fake clock) become comments.
const js = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const xq = (s) => (String(s).includes('"') ? `'${s}'` : `"${s}"`); // XPath string literal
const envVal = (v) => {
  const s = String(v ?? ''); const one = s.match(/^\$\{(ENV|VAR):([A-Za-z0-9_]+)\}$/); if (one) return `need('${one[2]}')`;
  if (/^\$\{(TOTP|MAILCODE|MAILLINK):/.test(s)) return "need('OTP') /* pass the one-time code with OTP=... */";
  if (!/\$\{/.test(s)) return js(s); return '`' + s.replace(/`/g, '\\`').replace(/\$\{(ENV|VAR):([A-Za-z0-9_]+)\}/g, '${need(\'$2\')}') + '`';
};
const fieldBy = (name) => `//label[contains(normalize-space(.), ${xq(name)})]//*[self::input or self::textarea or self::select] | //*[@id=//label[contains(normalize-space(.), ${xq(name)})]/@for] | //*[@aria-label=${xq(name)}]`;

export function wdioSelector(t) {
  if (typeof t === 'string') t = { text: t };
  if (t.testId) return `[data-testid="${t.testId}"]`; if (t.css) return t.css; if (t.placeholder) return `[placeholder="${t.placeholder}"]`; if (t.label) return fieldBy(t.label);
  if (t.alt) return `img[alt="${t.alt}"]`; if (t.title) return `[title="${t.title}"]`;
  if (t.role) {
    const n = t.name; const eq = n === undefined ? '' : t.exact === false ? `[contains(normalize-space(.), ${xq(n)})]` : `[normalize-space(.)=${xq(n)} or @aria-label=${xq(n)}]`;
    if (['textbox', 'searchbox', 'combobox', 'spinbutton', 'checkbox', 'radio', 'switch'].includes(t.role) && n !== undefined) return fieldBy(n);
    const tag = { button: '(self::button or @role="button" or (self::input and (@type="submit" or @type="button")))', link: '(self::a or @role="link")', heading: '(self::h1 or self::h2 or self::h3 or self::h4 or self::h5 or self::h6 or @role="heading")' }[t.role] || `@role="${t.role}"`;
    return `//*[${tag}]${eq}`;
  }
  if (t.text) return t.exact ? `//*[normalize-space(text())=${xq(t.text)}]` : `//*[contains(normalize-space(.), ${xq(t.text)}) and not(*[contains(normalize-space(.), ${xq(t.text)})])]`;
  return null;
}

export function toWdio(flow, { target = 'tauri' } = {}) {
  const S = (t) => { const s = wdioSelector(t); return s ? `$(${js(s)})` : null; }; const out = []; let skipped = 0; let first = true;
  const steps = flow.actors ? flow.steps.filter((s) => !s.as || s.as === Object.keys(flow.actors)[0]) : flow.steps;
  for (const st of steps) {
    if (st.note) out.push(`// ${st.note}`); let e;
    if (st.goto !== undefined) { if (target === 'web') out.push(`await browser.url(${envVal(st.goto)});`); else { out.push(`// ${first ? 'the app opens on its start page' : 'page change in a web flow; in the app, add the clicks that get there'}: goto ${st.goto}`); if (!first) skipped++; } first = false; continue; }
    first = false;
    if (st.click && (e = S(st.click))) { out.push(`await ${e}.click();`); continue; }
    if (st.dblclick && (e = S(st.dblclick))) { out.push(`await ${e}.doubleClick();`); continue; }
    if (st.hover && (e = S(st.hover))) { out.push(`await ${e}.moveTo();`); continue; }
    if ((st.fill || st.type) && (e = S(st.fill || st.type))) { out.push(`await ${e}.setValue(${envVal(st.value)});`); continue; }
    if (st.select && (e = S(st.select))) { out.push(`await ${e}.selectByAttribute('value', ${envVal(st.value)});`); continue; }
    if ((st.check || st.uncheck) && (e = S(st.check || st.uncheck))) { out.push(`{ const el = await ${e}; if ((await el.isSelected()) !== ${Boolean(st.check)}) await el.click(); }`); continue; }
    if (st.press) { out.push(`await browser.keys([${js(st.press)}]);`); continue; }
    if (st.expectVisible && (e = S(st.expectVisible))) { out.push(`await expect(${e}).toBeDisplayed();`); continue; }
    if (st.expectHidden && (e = S(st.expectHidden))) { out.push(`await expect(${e}).not.toBeDisplayed();`); continue; }
    if (st.expectText && (e = S(st.expectText))) { out.push(`await expect(${e}).toHaveText(expect.stringContaining(${envVal(st.text)}));`); continue; }
    if (st.expectValue && (e = S(st.expectValue))) { out.push(`await expect(${e}).toHaveValue(${envVal(st.value)});`); continue; }
    if (st.expectCount && (e = S(st.expectCount))) { out.push(`await expect($$(${js(wdioSelector(st.expectCount))})).toBeElementsArrayOfSize(${st.count});`); continue; }
    if (st.waitFor && (e = S(st.waitFor))) { out.push(`await ${e}.waitForDisplayed();`); continue; }
    if (st.expectUrl && target === 'web') { out.push(`await expect(browser).toHaveUrl(expect.stringContaining(${js(String(st.expectUrl).replace(/\*+/g, ''))}));`); continue; }
    if (st.expectTitle) { out.push(`await expect(browser).toHaveTitle(expect.stringContaining(${js(st.expectTitle)}));`); continue; }
    if (st.wait) { out.push(`await browser.pause(${Number(st.wait)}); // TODO: wait for something visible instead`); continue; }
    if (st.reload) { out.push('await browser.refresh();'); continue; }
    if (st.back) { out.push('await browser.back();'); continue; }
    if (st.screenshot) { out.push(`await browser.pause(300); await browser.saveScreenshot(${js(`./${st.screenshot}.png`)}); // pause: WebKit repaints late`); continue; }
    if (Object.keys(st).every((k) => k === 'note' || k === 'as')) continue;
    out.push(`// not converted (Playwright-only step): ${JSON.stringify(st)}`); skipped++;
  }
  const code = [`// Made by BVT EYE & HANDS from the flow "${flow.name}" for WebdriverIO${target === 'tauri' ? ' + tauri-driver (a Tauri desktop app)' : ''}.`, '// Keep every expect: they are the test.', ...(out.some((l) => l.includes('need(')) ? ['const need = (n) => { const v = process.env[n]; if (v === undefined || v === \'\') throw new Error(`Set ${n} before running this test (e.g. ${n}=... npm run test:e2e)`); return v; };'] : []),
    `describe(${js(flow.name)}, () => {`, `  it(${js(flow.name)}, async () => {`, ...out.map((l) => `    ${l}`), '  });', '});', ''].join('\n');
  return { code, skipped, actorsDropped: flow.actors ? Object.keys(flow.actors).length - 1 : 0 };
}
