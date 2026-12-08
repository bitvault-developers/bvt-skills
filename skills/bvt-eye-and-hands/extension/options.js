const $ = (id) => document.getElementById(id);
async function load() {
  const s = await chrome.storage.local.get(['port', 'busyCheck']);
  $('port').value = s.port || 47321; $('busy').checked = s.busyCheck !== 'off';
}
async function status() {
  const r = await chrome.runtime.sendMessage({ bvt: 'status' }).catch(() => null);
  const st = $('st');
  if (!r) { st.textContent = 'unknown'; return; }
  if (r.attached) { st.textContent = `working in ${r.attached} tab(s)`; st.className = 'ok'; }
  else if (r.linked) { st.textContent = 'connected to the skill, idle'; st.className = 'ok'; }
  else { st.textContent = 'not connected (start a run with --real-chrome; it connects within 30 s)'; st.className = 'no'; }
}
$('save').onclick = async () => { await chrome.storage.local.set({ port: Number($('port').value) || 47321, busyCheck: $('busy').checked ? 'on' : 'off' }); $('saved').textContent = 'Saved.'; };
$('go').onclick = async () => { await chrome.runtime.sendMessage({ bvt: 'connect' }).catch(() => {}); setTimeout(status, 800); };
load(); status(); setInterval(status, 3000);
