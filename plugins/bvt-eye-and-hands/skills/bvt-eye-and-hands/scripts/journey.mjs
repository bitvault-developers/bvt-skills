#!/usr/bin/env node
// Real user journeys -> draft flows. Input: a JSON list of analytics events (PostHog style: $pageview, $autocapture).
//   node journey.mjs events.json [--out flows] [--base https://staging.site] [--max 5] [--min-steps 3]
// It never copies what users typed. Drafts need a person (or Claude) to add checks before they count as tests.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs, redact, slug } from '../lib/core.mjs';

const { flags, rest } = parseArgs(process.argv.slice(2));
try {
  if (!rest[0] || flags.help) { console.log('Usage: node journey.mjs <events.json> [--out flows] [--base <url>] [--max 5] [--min-steps 3]\nEvents: a JSON array (or {results:[...]}) of { event, timestamp, distinct_id, properties }. Export them from analytics for your own site.'); process.exit(rest[0] ? 0 : 2); }
  const text = fs.readFileSync(rest[0], 'utf8').trim(); let raw;
  try { raw = JSON.parse(text); } catch { raw = text.split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)); } // JSON Lines (one event per line, as file exports give)
  if (raw && Array.isArray(raw.columns) && Array.isArray(raw.results) && Array.isArray(raw.results[0] ?? [])) raw = raw.results.map((r) => Object.fromEntries(raw.columns.map((c, i) => [c, r[i]]))); // SQL result: columns + rows
  let events = (Array.isArray(raw) ? raw : raw.results || raw.events || []).filter((e) => e && e.event);
  events = events.map((e) => ({ ...e, properties: typeof e.properties === 'string' ? (() => { try { return JSON.parse(e.properties); } catch { return {}; } })() : e.properties || {} }));
  if (!events.length) throw new Error('No events found in the file.');
  const P = (e) => e.properties || {}; const when = (e) => new Date(e.timestamp || P(e).$time * 1000 || 0).getTime();
  const pathOf = (e) => { const u = P(e).$pathname || P(e).$current_url || ''; try { return u.startsWith('http') ? new URL(u).pathname : u || '/'; } catch { return '/'; } };

  // group by session, in time order
  const sessions = {}; for (const e of events) (sessions[P(e).$session_id || e.distinct_id || 'one'] ||= []).push(e);
  const pathCount = {}; const clickCount = {}; const journeys = [];
  for (const [id, list] of Object.entries(sessions)) {
    list.sort((a, b) => when(a) - when(b)); const steps = []; let lastPath = null; let errors = 0;
    for (const e of list) {
      const p = pathOf(e);
      if (e.event === '$pageview') { pathCount[p] = (pathCount[p] || 0) + 1; if (p !== lastPath) { steps.push(steps.length ? { expectUrl: `**${p}`, note: 'the user landed here' } : { goto: p }); lastPath = p; } }
      else if (e.event === '$autocapture' && (P(e).$event_type || 'click') === 'click') {
        const chain = String(e.elements_chain || P(e).$elements_chain || ''); const tag = (chain.match(/^([a-z0-9]+)/i) || [])[1] || (e.elements?.[0]?.tag_name) || P(e).tag_name || '';
        const text = String(P(e).$el_text || e.elements?.[0]?.text || (chain.match(/text="([^"]{1,60})"/) || [])[1] || '').trim().slice(0, 60); const testId = (chain.match(/attr__data-testid="([^"]+)"/) || [])[1]; const aria = (chain.match(/attr__aria-label="([^"]+)"/) || [])[1];
        const name = aria || text; let target = null;
        if (testId) target = { testId }; else if (name && tag === 'a') target = { role: 'link', name }; else if (name && (tag === 'button' || /submit|button/.test(chain.slice(0, 80)))) target = { role: 'button', name }; else if (name) target = { text: name };
        if (!target) continue; const key = `${p} -> ${name || testId}`; clickCount[key] = (clickCount[key] || 0) + 1;
        const prev = steps[steps.length - 1]; if (!prev || JSON.stringify(prev.click) !== JSON.stringify(target)) steps.push({ click: target });
      } else if (e.event === '$autocapture' && ['change', 'submit'].includes(P(e).$event_type)) steps.push({ note: `the user ${P(e).$event_type === 'submit' ? 'sent a form' : 'filled a field'} here: add fill steps with TEST values (typed text is never copied)` });
      else if (e.event === '$exception' || e.event === '$rageclick') { errors++; steps.push({ note: `${e.event === '$rageclick' ? 'RAGE CLICK' : 'ERROR'} here in the real session: ${redact(String(P(e).$exception_message || P(e).$el_text || '')).slice(0, 100)}`, screenshot: `problem-${errors}` }); }
    }
    if (steps.length >= Number(flags['min-steps'] || 3)) journeys.push({ id, steps, errors, signature: steps.map((s) => s.goto || s.expectUrl || JSON.stringify(s.click || '')).join('|') });
  }
  // same journey walked by many users = one draft with a count; journeys with errors first
  const merged = {}; for (const j of journeys) { const m = (merged[j.signature] ||= { ...j, users: 0 }); m.users++; m.errors = Math.max(m.errors, j.errors); }
  const ranked = Object.values(merged).sort((a, b) => b.errors - a.errors || b.users - a.users).slice(0, Number(flags.max || 5));
  const out = path.resolve(String(flags.out || 'flows')); fs.mkdirSync(out, { recursive: true }); const written = [];
  ranked.forEach((j, i) => {
    const first = j.steps.find((s) => s.goto)?.goto || '/'; const name = `journey-${i + 1}-${first === '/' ? 'home' : slug(first)}`; const file = path.join(out, `${name}.json`);
    const steps = j.steps;
    fs.writeFileSync(file, JSON.stringify({ name, draft: true, source: `${j.users} real session(s)${j.errors ? `, ${j.errors} problem(s) seen` : ''}`, ...(flags.base ? { baseUrl: String(flags.base) } : {}), steps }, null, 2)); written.push({ file, users: j.users, errors: j.errors, steps: steps.length });
  });
  const top = (m, n) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);
  console.log([`# Journeys from ${events.length} event(s), ${Object.keys(sessions).length} session(s)`, '', '## Test these first (most visited pages)', ...top(pathCount, 8).map(([p, n]) => `- ${p}  (${n} views)`), '', '## Most used controls', ...top(clickCount, 8).map(([k, n]) => `- ${k}  (${n} clicks)`),
    '', '## Draft flows written', ...(written.length ? written.map((w) => `- ${w.file}: ${w.steps} step(s), ${w.users} session(s)${w.errors ? `, ${w.errors} PROBLEM(S) in real use` : ''}`) : ['- none (sessions were too short; lower --min-steps)']),
    '', 'Next: open each draft, add expect steps and test values, run it with hands.mjs flow on staging, then --codify. Steps that carry only a note are reminders; hands.mjs passes over them.'].join('\n'));
} catch (e) { console.error(`[journey] ${e.message}`); process.exit(2); }
