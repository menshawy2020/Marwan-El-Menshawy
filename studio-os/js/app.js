// Studio OS — studio side
import { t, esc, money, fmtDate, fmtDateTime, getLang, setLang, applyDir, safeLink } from './i18n.js';
import { CONFIG, store } from './config.js';
import { getBackend } from './data.js';

const STAGES = ['new', 'contacted', 'quoted', 'booked', 'lost'];
const STATUSES = ['brief', 'planning', 'shoot', 'editing', 'review', 'delivered', 'done'];
const PROD_COLS = ['planning', 'shoot', 'editing', 'review', 'delivered'];
const SERVICES = ['event', 'corporate', 'brand', 'wedding', 'product', 'editing', 'other'];
const SOURCES = ['website', 'instagram', 'whatsapp', 'referral', 'repeat', 'other'];
const CURRENCIES = ['EGP', 'AED', 'USD', 'EUR', 'SAR'];
const OB = ['brief', 'quote_sent', 'quote_ok', 'terms', 'deposit', 'plan', 'date', 'portal'];
const KINDS = ['photos', 'video', 'reel', 'album', 'other'];
const VIEWS = [
  { id: 'dashboard', n: '00', ic: '◉', short: 'home' },
  { id: 'leads', n: '01', ic: '☰', short: 'leads' },
  { id: 'onboarding', n: '02', ic: '✓', short: 'onboarding' },
  { id: 'production', n: '03', ic: '▶', short: 'production' },
  { id: 'revisions', n: '05', ic: '↺', short: 'revisions' },
  { id: 'finances', n: '06', ic: '$', short: 'money' },
];

const S = { view: store.get('studioos-view') || 'dashboard', projects: [], deliverables: [], feedback: [], txns: [], openId: null, tab: 'details', month: new Date().toISOString().slice(0, 7) };
let B;
const $ = (sel, root = document) => root.querySelector(sel);
const app = () => document.getElementById('app');
const today = () => new Date().toISOString().slice(0, 10);
const proj = (id) => S.projects.find(p => p.id === id);
const opt = (vals, cur, prefix) => vals.map(v => `<option value="${v}" ${v === cur ? 'selected' : ''}>${esc(prefix ? t(prefix + v) : v)}</option>`).join('');
const portalUrl = (p) => new URL(B && B.demo ? 'portal.html#' + p.portal_token : 'portal.html?t=' + encodeURIComponent(p.portal_token), location.href).href;

function toast(msg) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; document.body.appendChild(el); setTimeout(() => el.remove(), 2200); }
async function copy(text) { try { await navigator.clipboard.writeText(text); } catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } toast(t('copied')); }
// In-app confirm / text prompt (window.confirm and prompt are blocked in some frames)
function ask(message, { input = null, ok = t('save'), danger = false } = {}) {
  return new Promise(resolve => {
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div class="overlay" style="justify-content:center;align-items:center;z-index:60"><div class="modal-c"><p style="margin-top:0">${esc(message)}</p>${input !== null ? `<input id="askin" value="${esc(input)}" placeholder="https://">` : ''}<div class="row" style="margin-top:14px"><span class="spacer"></span><button class="btn" data-a="0">${esc(t('cancel'))}</button><button class="btn ${danger ? 'danger' : 'primary'}" data-a="1">${esc(ok)}</button></div></div></div>`;
    document.body.appendChild(wrap);
    const done = (v) => { wrap.remove(); resolve(v); };
    wrap.querySelector('[data-a="0"]').onclick = () => done(input !== null ? null : false);
    wrap.querySelector('[data-a="1"]').onclick = () => done(input !== null ? wrap.querySelector('#askin').value : true);
    const ai = wrap.querySelector('#askin'); if (ai) ai.focus();
  });
}
async function guard(fn) { try { await fn(); } catch (e) { console.error(e); toast(e.message || String(e)); } }

/* ---------- boot & auth ---------- */
async function boot() {
  applyDir();
  B = await getBackend();
  const s = await B.session();
  if (!s) return renderLogin();
  await loadAll();
  renderShell();
}
async function loadAll() {
  [S.projects, S.deliverables, S.feedback, S.txns] = await Promise.all(['studio_projects', 'studio_deliverables', 'studio_feedback', 'studio_transactions'].map(x => B.list(x)));
}
async function renderLogin() {
  const open = await B.setupOpen().catch(() => false);
  app().innerHTML = `<div class="login"><div class="card viewfinder">
    <div class="row"><span class="rec">REC</span><span class="spacer"></span><button class="btn sm" id="lg">${getLang() === 'ar' ? 'English' : 'العربية'}</button></div>
    <h1>${esc(t('app'))}</h1><div class="muted small" style="margin-bottom:18px">${esc(open ? t('setup_hint') : t('setup_closed'))}</div>
    <form id="f"><div class="field"><label>${t('username')}</label><input name="u" autocomplete="username" required></div>
    <div class="field"><label>${t('password')}</label><input name="p" type="password" autocomplete="${open ? 'new-password' : 'current-password'}" required minlength="${open ? 10 : 1}"></div>
    <div class="small" id="err" style="color:var(--rec);min-height:18px"></div>
    <button class="btn primary" style="width:100%;justify-content:center">${esc(open ? t('create_account') : t('signin'))}</button></form>
    <div class="tc" style="margin-top:16px">ƒ/2.8 · 1/250 · ISO 400</div></div></div>`;
  $('#lg').onclick = () => { setLang(getLang() === 'ar' ? 'en' : 'ar'); renderLogin(); };
  $('#f').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target; $('#err').textContent = '';
    try { open ? await B.createAccount(f.elements.u.value, f.elements.p.value) : await B.signIn(f.elements.u.value, f.elements.p.value); await loadAll(); renderShell(); }
    catch (er) { $('#err').textContent = er.message === 'bad_login' ? t('bad_login') : er.message; }
  };
}

/* ---------- shell ---------- */
function renderShell() {
  const nav = VIEWS.map(v => `<button data-v="${v.id}" class="${S.view === v.id ? 'on' : ''}"><span class="n">${v.n}</span>${esc(t(v.id))}</button>`).join('');
  const bnav = VIEWS.map(v => `<button data-v="${v.id}" class="${S.view === v.id ? 'on' : ''}"><span class="ic">${v.ic}</span>${esc(t(v.short))}</button>`).join('');
  app().innerHTML = `<div class="shell grain">
    <aside class="side"><div class="brand"><div class="logo">M</div><div><b>${esc(t('app'))}</b><span>${esc(CONFIG.STUDIO_NAME)}</span></div></div>
      <nav class="nav">${nav}</nav>
      <div class="foot nav"><button data-act="settings"><span class="n">⚙</span>${t('settings')}</button></div></aside>
    <main class="main" id="main"></main>
    <nav class="bottom-nav">${bnav}</nav></div><div id="layer"></div>`;
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { S.view = b.dataset.v; store.set('studioos-view', S.view); renderShell(); });
  document.querySelector('[data-act=settings]').onclick = openSettings;
  renderView();
  if (S.openId) renderDrawer();
}
function topbar(title, sub, actions = '') {
  const now = new Date(); const tc = [now.getHours(), now.getMinutes(), now.getSeconds()].map(n => String(n).padStart(2, '0')).join(':') + ':00';
  return `${B.demo ? `<div class="demo-banner">${esc(t('demo_banner'))}</div>` : ''}
  <div class="top"><div><div class="row"><span class="rec">REC</span><span class="tc">${tc}</span></div><h1>${esc(title)}</h1>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}</div>
  <div class="row">${actions}<button class="icon-btn mob-settings" title="${esc(t('settings'))}" data-act="settings2">⚙</button></div></div>`;
}
function renderView() {
  const m = $('#main');
  const fn = { dashboard: viewDashboard, leads: viewLeads, onboarding: viewOnboarding, production: viewProduction, revisions: viewRevisions, finances: viewFinances }[S.view] || viewDashboard;
  m.innerHTML = fn();
  m.querySelectorAll('[data-open]').forEach(el => el.onclick = (e) => { if (e.target.closest('[data-stop]')) return; openProject(el.dataset.open); });
  m.querySelectorAll('[data-act=add-lead]').forEach(b => b.onclick = () => openLeadForm());
  m.querySelectorAll('[data-act=settings2]').forEach(b => b.onclick = openSettings);
  m.querySelectorAll('[data-move]').forEach(b => b.onclick = (e) => { e.stopPropagation(); const [id, field, val] = b.dataset.move.split('|'); guard(() => patchProject(id, { [field]: val })); });
  m.querySelectorAll('[data-ob]').forEach(c => c.onchange = () => { const [id, k] = c.dataset.ob.split('|'); const p = proj(id); guard(() => patchProject(id, { onboarding: { ...p.onboarding, [k]: c.checked } })); });
  m.querySelectorAll('[data-act=add-txn]').forEach(b => b.onclick = () => openTxnForm());
  m.querySelectorAll('[data-txn]').forEach(r => r.onclick = () => openTxnForm(S.txns.find(x => x.id === r.dataset.txn)));
  const mi = $('#month', m); if (mi) mi.onchange = () => { S.month = mi.value; renderView(); };
}

/* ---------- helpers ---------- */
const delivFor = (pid) => S.deliverables.filter(d => d.project_id === pid).sort((a, b) => (a.sort - b.sort) || a.created_at.localeCompare(b.created_at));
const obDone = (p) => OB.filter(k => p.onboarding && p.onboarding[k]).length;
const paidFor = (pid) => S.txns.filter(x => x.project_id === pid && x.kind === 'income' && x.status === 'paid').reduce((a, x) => a + Number(x.amount), 0);
function pillStage(s) { const c = { new: 'blue', contacted: '', quoted: 'gold', booked: 'green', lost: 'red' }[s] || ''; return `<span class="pill ${c}">${esc(t('stage_' + s))}</span>`; }
function pillD(s) { const c = { in_progress: '', ready: 'gold', changes: 'red', approved: 'green' }[s]; return `<span class="pill ${c}">${esc(t('d_' + s))}</span>`; }
function tile(p, extra = '') {
  return `<div class="tile" data-open="${p.id}"><b>${esc(p.title)}</b><div class="muted small">${esc(p.client_name)}${p.company ? ' · ' + esc(p.company) : ''}</div>
    <div class="meta"><span class="pill">${esc(t('svc_' + p.service))}</span>${p.shoot_date ? `<span class="pill">📅 ${esc(fmtDate(p.shoot_date))}</span>` : ''}${Number(p.price) ? `<span class="pill gold">${esc(money(p.price, p.currency))}</span>` : ''}</div>${extra}</div>`;
}
function moveBtns(p, field, list) {
  const i = list.indexOf(p[field]); const prev = list[i - 1], next = list[i + 1];
  const rtl = getLang() === 'ar';
  return `<div class="move" data-stop>${prev ? `<button class="btn sm" data-move="${p.id}|${field}|${prev}">${rtl ? '→' : '←'} ${esc(t((field === 'stage' ? 'stage_' : 'status_') + prev))}</button>` : '<span></span>'}
    ${next ? `<button class="btn sm" data-move="${p.id}|${field}|${next}">${esc(t((field === 'stage' ? 'stage_' : 'status_') + next))} ${rtl ? '←' : '→'}</button>` : ''}</div>`;
}
async function patchProject(id, patch) {
  const r = await B.update('studio_projects', id, patch);
  const i = S.projects.findIndex(p => p.id === id); S.projects[i] = r; refresh();
}
function refresh() { renderView(); if (S.openId) renderDrawer(); }

/* ---------- 00 Dashboard ---------- */
function viewDashboard() {
  const month = today().slice(0, 7);
  const open = S.projects.filter(p => ['new', 'contacted', 'quoted'].includes(p.stage));
  const booked = S.projects.filter(p => p.stage === 'booked');
  const bookedMonth = booked.filter(p => (p.shoot_date || p.created_at).slice(0, 7) === month);
  const prod = booked.filter(p => ['planning', 'shoot', 'editing', 'review'].includes(p.status));
  const waiting = S.deliverables.filter(d => d.status === 'ready');
  const incomeByCur = {}; S.txns.filter(x => x.kind === 'income' && x.status === 'paid' && x.date.slice(0, 7) === month).forEach(x => incomeByCur[x.currency] = (incomeByCur[x.currency] || 0) + Number(x.amount));
  const outByCur = {}; booked.forEach(p => { const r = Number(p.price || 0) - paidFor(p.id); if (r > 0) outByCur[p.currency] = (outByCur[p.currency] || 0) + r; });
  const curList = (o) => Object.keys(o).length ? Object.entries(o).map(([c, v]) => money(v, c)).join(' · ') : '0';
  const att = [];
  S.projects.filter(p => p.stage === 'new').forEach(p => att.push({ p, txt: t('att_new_lead'), c: 'blue' }));
  S.deliverables.filter(d => d.status === 'changes').forEach(d => { const p = proj(d.project_id); if (p) att.push({ p, txt: t('att_changes') + ': ' + d.title, c: 'red' }); });
  booked.filter(p => p.deadline && p.deadline < today() && !['delivered', 'done'].includes(p.status)).forEach(p => att.push({ p, txt: t('att_overdue'), c: 'red' }));
  S.projects.filter(p => p.brief_submitted_at && !p.onboarding?.brief_seen).forEach(p => att.push({ p, txt: t('att_brief'), c: 'gold' }));
  const up = [];
  booked.forEach(p => { if (p.shoot_date && p.shoot_date >= today()) up.push({ p, d: p.shoot_date, k: t('shoot_date') }); if (p.deadline && p.deadline >= today() && !['delivered', 'done'].includes(p.status)) up.push({ p, d: p.deadline, k: t('deadline') }); });
  up.sort((a, b) => a.d.localeCompare(b.d));
  return topbar(t('dashboard'), CONFIG.STUDIO_NAME + ' · ' + CONFIG.STUDIO_SUB, `<button class="btn primary" data-act="add-lead">+ ${t('add_lead')}</button>`) + `
  <div class="stats">
    <div class="stat"><div class="k">${t('open_leads')}</div><div class="v">${open.length}</div></div>
    <div class="stat"><div class="k">${t('booked_month')}</div><div class="v">${bookedMonth.length}</div></div>
    <div class="stat"><div class="k">${t('in_production')}</div><div class="v">${prod.length}</div></div>
    <div class="stat"><div class="k">${t('waiting_client')}</div><div class="v">${waiting.length}</div></div>
    <div class="stat"><div class="k">${t('income_month')}</div><div class="v gold" style="font-size:18px">${esc(curList(incomeByCur))}</div></div>
    <div class="stat"><div class="k">${t('outstanding')}</div><div class="v" style="font-size:18px">${esc(curList(outByCur))}</div></div>
  </div>
  <div class="cols2">
    <div class="card"><h3>${t('attention')}</h3><div class="list">${att.length ? att.slice(0, 10).map(a => `<div class="it" data-open="${a.p.id}"><span class="pill ${a.c}">•</span><div style="flex:1;min-width:0"><div>${esc(a.p.title)}</div><div class="muted small">${esc(a.txt)}</div></div></div>`).join('') : `<div class="empty">${t('nothing')}</div>`}</div></div>
    <div class="card"><h3>${t('upcoming')}</h3><div class="list">${up.length ? up.slice(0, 10).map(u => `<div class="it" data-open="${u.p.id}"><span class="mono small" style="width:86px">${esc(fmtDate(u.d))}</span><div style="flex:1;min-width:0"><div>${esc(u.p.title)}</div><div class="muted small">${esc(u.k)}${u.p.location ? ' · ' + esc(u.p.location) : ''}</div></div></div>`).join('') : `<div class="empty">${t('nothing')}</div>`}</div></div>
  </div>`;
}

/* ---------- 01 Leads (CRM) ---------- */
function viewLeads() {
  const cols = STAGES.map(s => { const items = S.projects.filter(p => p.stage === s); return `<div class="col"><div class="col-h"><span>${esc(t('stage_' + s))}</span><span class="count">${items.length}</span></div>${items.map(p => tile(p, moveBtns(p, 'stage', STAGES))).join('') || `<div class="empty">—</div>`}</div>`; }).join('');
  return topbar(t('leads'), '', `<button class="btn primary" data-act="add-lead">+ ${t('add_lead')}</button>`) + `<div class="board">${cols}</div>`;
}

/* ---------- 02 Onboarding ---------- */
function viewOnboarding() {
  const list = S.projects.filter(p => p.stage === 'booked' && !['delivered', 'done'].includes(p.status) && (['brief', 'planning'].includes(p.status) || obDone(p) < OB.length));
  return topbar(t('onboarding'), '') + `<div class="cols2">${list.map(p => `<div class="card"><div class="row" style="cursor:pointer" data-open="${p.id}"><div style="flex:1"><b>${esc(p.title)}</b><div class="muted small">${esc(p.client_name)}${p.shoot_date ? ' · ' + esc(fmtDate(p.shoot_date)) : ''}</div></div><span class="mono small">${obDone(p)}/${OB.length}</span></div>
    <div class="bar"><i style="width:${Math.round(obDone(p) / OB.length * 100)}%"></i></div>
    ${OB.map(k => `<label class="check ${p.onboarding?.[k] ? 'done' : ''}"><input type="checkbox" data-ob="${p.id}|${k}" ${p.onboarding?.[k] ? 'checked' : ''}><span>${esc(t('ob_' + k))}</span></label>`).join('')}</div>`).join('') || `<div class="card empty">${t('nothing')}</div>`}</div>`;
}

/* ---------- 03 Production ---------- */
function viewProduction() {
  const booked = S.projects.filter(p => p.stage === 'booked');
  const cols = PROD_COLS.map(s => { const items = booked.filter(p => p.status === s || (s === 'planning' && p.status === 'brief')); return `<div class="col"><div class="col-h"><span>${esc(t('status_' + s))}</span><span class="count">${items.length}</span></div>${items.map(p => { const ds = delivFor(p.id); const extra = ds.length ? `<div class="meta">${ds.map(d => pillD(d.status)).join('')}</div>` : ''; return tile(p, extra + moveBtns(p, 'status', STATUSES)); }).join('') || `<div class="empty">—</div>`}</div>`; }).join('');
  return topbar(t('production'), '') + `<div class="board">${cols}</div>`;
}

/* ---------- 05 Revisions ---------- */
function viewRevisions() {
  const queue = S.deliverables.filter(d => d.status === 'changes');
  const lastAsk = (d) => [...S.feedback].reverse().find(f => f.deliverable_id === d.id && f.author === 'client' && f.kind === 'changes');
  const rows = S.deliverables.map(d => ({ d, p: proj(d.project_id) })).filter(x => x.p);
  return topbar(t('revisions'), '') + `
  <div class="card" style="margin-bottom:14px"><h3>${t('rev_queue')}</h3><div class="list">${queue.map(d => { const p = proj(d.project_id); const f = lastAsk(d); return p ? `<div class="it" data-open="${p.id}"><span class="pill red">v${d.version}</span><div style="flex:1;min-width:0"><div>${esc(d.title)} · <span class="muted">${esc(p.title)}</span></div><div class="small">${esc(f?.message || '')}</div></div><span class="mono small">${esc(t('rounds_of', { a: d.rounds_used, b: p.revision_limit }))}</span></div>` : ''; }).join('') || `<div class="empty">${t('nothing')}</div>`}</div></div>
  <div class="card"><h3>${t('rev_all')}</h3><div class="table-wrap"><table><thead><tr><th>${t('deliverable_title')}</th><th>${t('project')}</th><th>${t('version')}</th><th>${t('rounds')}</th><th>${t('status')}</th></tr></thead><tbody>
  ${rows.map(({ d, p }) => `<tr data-open="${p.id}" style="cursor:pointer"><td>${esc(d.title)}</td><td class="muted">${esc(p.title)}</td><td class="mono">v${d.version}</td><td><span class="mono ${d.rounds_used >= p.revision_limit ? '' : ''}">${esc(t('rounds_of', { a: d.rounds_used, b: p.revision_limit }))}</span>${d.rounds_used >= p.revision_limit ? ` <span class="pill red">${esc(t('limit_reached'))}</span>` : ''}</td><td>${pillD(d.status)}</td></tr>`).join('') || `<tr><td colspan="5" class="empty">${t('nothing')}</td></tr>`}
  </tbody></table></div></div>`;
}

/* ---------- 06 Finances ---------- */
function viewFinances() {
  const inMonth = S.txns.filter(x => x.date.slice(0, 7) === S.month).sort((a, b) => b.date.localeCompare(a.date));
  const sums = {}; inMonth.forEach(x => { const c = sums[x.currency] ||= { income: 0, expense: 0, due: 0 }; if (x.status === 'due') c.due += x.kind === 'income' ? Number(x.amount) : 0; else c[x.kind] += Number(x.amount); });
  const curs = Object.keys(sums).length ? Object.keys(sums) : ['EGP'];
  const booked = S.projects.filter(p => p.stage === 'booked' && Number(p.price) > 0);
  return topbar(t('finances'), '', `<input type="month" id="month" value="${S.month}" style="width:auto"><button class="btn primary" data-act="add-txn">+ ${t('add_txn')}</button>`) + `
  ${curs.map(c => { const s = sums[c] || { income: 0, expense: 0, due: 0 }; return `<div class="stats"><div class="stat"><div class="k">${t('income')} · ${c}</div><div class="v gold">${esc(money(s.income, c))}</div></div><div class="stat"><div class="k">${t('expense')} · ${c}</div><div class="v">${esc(money(s.expense, c))}</div></div><div class="stat"><div class="k">${t('profit')} · ${c}</div><div class="v" style="color:${s.income - s.expense >= 0 ? 'var(--ok)' : 'var(--rec)'}">${esc(money(s.income - s.expense, c))}</div></div><div class="stat"><div class="k">${t('due')} · ${c}</div><div class="v">${esc(money(s.due, c))}</div></div></div>`; }).join('')}
  <div class="cols2">
  <div class="card"><h3>${t('month')}</h3><div class="table-wrap"><table><thead><tr><th>${t('date')}</th><th>${t('category')}</th><th>${t('project')}</th><th class="num">${t('amount')}</th></tr></thead><tbody>
  ${inMonth.map(x => `<tr data-txn="${x.id}" style="cursor:pointer"><td class="mono small">${esc(fmtDate(x.date))}</td><td>${esc(x.category || '')} ${x.status === 'due' ? `<span class="pill gold">${t('due')}</span>` : ''}</td><td class="muted small">${esc(proj(x.project_id)?.title || t('none'))}</td><td class="num" style="color:${x.kind === 'income' ? 'var(--ok)' : 'var(--rec)'}">${x.kind === 'income' ? '+' : '−'}${esc(money(x.amount, x.currency))}</td></tr>`).join('') || `<tr><td colspan="4" class="empty">${t('nothing')}</td></tr>`}
  </tbody></table></div></div>
  <div class="card"><h3>${t('per_project')}</h3><div class="table-wrap"><table><thead><tr><th>${t('project')}</th><th class="num">${t('price')}</th><th class="num">${t('collected')}</th><th class="num">${t('remaining')}</th></tr></thead><tbody>
  ${booked.map(p => { const paid = paidFor(p.id); const rem = Number(p.price) - paid; return `<tr data-open="${p.id}" style="cursor:pointer"><td>${esc(p.title)}</td><td class="num">${esc(money(p.price, p.currency))}</td><td class="num">${esc(money(paid, p.currency))}</td><td class="num" style="color:${rem > 0 ? 'var(--warn)' : 'var(--ok)'}">${esc(money(rem, p.currency))}</td></tr>`; }).join('') || `<tr><td colspan="4" class="empty">${t('nothing')}</td></tr>`}
  </tbody></table></div></div></div>`;
}

/* ---------- forms ---------- */
function modal(html, onMount) {
  const layer = $('#layer');
  layer.innerHTML = `<div class="overlay" style="justify-content:center;align-items:center"><div class="modal-c">${html}</div></div>`;
  const ov = layer.firstElementChild; ov.onclick = (e) => { if (e.target === ov) closeModal(); };
  layer.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);
  onMount && onMount(layer);
}
function closeModal() { $('#layer').innerHTML = ''; if (S.openId) renderDrawer(); }

const rateName = (r) => (getLang() === 'ar' ? r.ar : r.en);
function rateLine(r) { return rateName(r) + ' · ' + money(r.price, 'EGP') + (r.unit === 'hour' ? ' ' + t('per_hour') : ''); }
function projectFields(p = {}) {
  const rates = CONFIG.RATES || [];
  return `${rates.length ? `<div class="field"><label>${t('package')}</label><select name="package" data-pkg><option value="">${esc(t('no_package'))}</option>${rates.map(r => `<option value="${r.id}">${esc(rateLine(r))}</option>`).join('')}</select></div>` : ''}<div class="field"><label>${t('title')}</label><input name="title" required value="${esc(p.title)}" placeholder="e.g. Ahmed & Lina wedding"></div>
  <div class="grid2"><div class="field"><label>${t('client_name')}</label><input name="client_name" required value="${esc(p.client_name)}"></div><div class="field"><label>${t('company')}</label><input name="company" value="${esc(p.company)}"></div></div>
  <div class="grid2"><div class="field"><label>${t('phone')}</label><input name="phone" value="${esc(p.phone)}"></div><div class="field"><label>${t('email')}</label><input name="email" type="email" value="${esc(p.email)}"></div></div>
  <div class="grid2"><div class="field"><label>${t('service')}</label><select name="service">${opt(SERVICES, p.service || 'event', 'svc_')}</select></div><div class="field"><label>${t('source')}</label><select name="source">${opt(SOURCES, p.source || 'website', 'src_')}</select></div></div>
  <div class="grid2"><div class="field"><label>${t('shoot_date')}</label><input name="shoot_date" type="date" value="${esc(p.shoot_date || '')}"></div><div class="field"><label>${t('deadline')}</label><input name="deadline" type="date" value="${esc(p.deadline || '')}"></div></div>
  <div class="field"><label>${t('location')}</label><input name="location" value="${esc(p.location)}"></div>
  <div class="grid3"><div class="field"><label>${t('price')}</label><input name="price" type="number" min="0" step="1" value="${esc(p.price ?? 0)}"></div><div class="field"><label>${t('currency')}</label><select name="currency">${opt(CURRENCIES, p.currency || 'EGP')}</select></div><div class="field"><label>${t('deposit_pct')}</label><input name="deposit_pct" type="number" min="0" max="100" value="${esc(p.deposit_pct ?? 50)}"></div></div>
  <div class="grid3"><div class="field"><label>${t('revision_limit')}</label><input name="revision_limit" type="number" min="0" max="10" value="${esc(p.revision_limit ?? 2)}"></div><div class="field"><label>${t('extra_round_fee')}</label><input name="extra_round_fee" type="number" min="0" value="${esc(p.extra_round_fee ?? 0)}"></div><div class="field"><label>${t('delivery_days')}</label><input name="delivery_days" type="number" min="0" value="${esc(p.delivery_days ?? 14)}"></div></div>
  <div class="field"><label>${t('notes')}</label><textarea name="notes">${esc(p.notes)}</textarea></div>`;
}
function wirePackage(root) {
  const sel = root.querySelector('[data-pkg]'); if (!sel) return;
  const f = sel.form;
  sel.onchange = () => {
    const r = (CONFIG.RATES || []).find(x => x.id === sel.value); if (!r) return;
    f.elements.service.value = r.service; f.elements.currency.value = 'EGP';
    f.elements.price.value = r.price;
  };
}
function readProject(f) {
  const v = (n) => f.elements[n].value.trim();
  return { title: v('title'), client_name: v('client_name'), company: v('company') || null, phone: v('phone') || null, email: v('email') || null, service: v('service'), source: v('source'), shoot_date: v('shoot_date') || null, deadline: v('deadline') || null, location: v('location') || null, price: Number(v('price') || 0), currency: v('currency'), deposit_pct: Number(v('deposit_pct') || 0), revision_limit: Number(v('revision_limit') || 0), extra_round_fee: Number(v('extra_round_fee') || 0), delivery_days: Number(v('delivery_days') || 0), notes: v('notes') || null };
}
function openLeadForm() {
  modal(`<h2 style="margin-top:0">${t('new_lead')}</h2><form id="lf">${projectFields()}<div class="row"><span class="spacer"></span><button type="button" class="btn" data-close>${t('cancel')}</button><button class="btn primary">${t('save')}</button></div></form>`, (l) => {
    wirePackage(l);
    $('#lf', l).onsubmit = (e) => { e.preventDefault(); guard(async () => { const r = await B.insert('studio_projects', { ...readProject(e.target), stage: 'new', status: 'brief' }); S.projects.push(r); closeModal(); toast(t('saved')); openProject(r.id); }); };
  });
}
function openTxnForm(x = null, presetProject = null) {
  const pid = x?.project_id ?? presetProject ?? '';
  const p0 = proj(pid);
  modal(`<h2 style="margin-top:0">${t('add_txn')}</h2><form id="tf">
    <div class="grid2"><div class="field"><label>${t('kind')}</label><select name="kind"><option value="income" ${x?.kind !== 'expense' ? 'selected' : ''}>${t('income')}</option><option value="expense" ${x?.kind === 'expense' ? 'selected' : ''}>${t('expense')}</option></select></div>
    <div class="field"><label>${t('status')}</label><select name="status"><option value="paid" ${x?.status !== 'due' ? 'selected' : ''}>${t('paid')}</option><option value="due" ${x?.status === 'due' ? 'selected' : ''}>${t('due')}</option></select></div></div>
    <div class="grid2"><div class="field"><label>${t('amount')}</label><input name="amount" type="number" min="0" step="0.01" required value="${esc(x?.amount ?? '')}"></div><div class="field"><label>${t('currency')}</label><select name="currency">${opt(CURRENCIES, x?.currency || p0?.currency || 'EGP')}</select></div></div>
    <div class="grid2"><div class="field"><label>${t('category')}</label><input name="category" list="cats" value="${esc(x?.category ?? '')}" placeholder="Deposit, Final payment, Equipment…"><datalist id="cats"><option>Deposit</option><option>Final payment</option><option>Extra revision round</option><option>Second shooter</option><option>Equipment rental</option><option>Transport</option><option>Software</option><option>Music licence</option></datalist></div><div class="field"><label>${t('date')}</label><input name="date" type="date" required value="${esc(x?.date ?? today())}"></div></div>
    <div class="field"><label>${t('project')}</label><select name="project_id"><option value="">${t('none')}</option>${S.projects.map(p => `<option value="${p.id}" ${p.id === pid ? 'selected' : ''}>${esc(p.title)}</option>`).join('')}</select></div>
    <div class="field"><label>${t('notes')}</label><input name="note" value="${esc(x?.note ?? '')}"></div>
    <div class="row">${x ? `<button type="button" class="btn danger" id="del">${t('delete')}</button>` : ''}<span class="spacer"></span><button type="button" class="btn" data-close>${t('cancel')}</button><button class="btn primary">${t('save')}</button></div></form>`, (l) => {
    $('#tf', l).onsubmit = (e) => {
      e.preventDefault(); const f = e.target;
      const row = { kind: f.elements.kind.value, status: f.elements.status.value, amount: Number(f.elements.amount.value), currency: f.elements.currency.value, category: f.elements.category.value.trim() || null, date: f.elements.date.value, project_id: f.elements.project_id.value || null, note: f.elements.note.value.trim() || null };
      guard(async () => { if (x) { const r = await B.update('studio_transactions', x.id, row); S.txns[S.txns.findIndex(y => y.id === x.id)] = r; } else S.txns.push(await B.insert('studio_transactions', row)); closeModal(); toast(t('saved')); refresh(); });
    };
    const d = $('#del', l); if (d) d.onclick = () => { ask(t('confirm_delete'), { ok: t('delete'), danger: true }).then(y => y && guard(async () => { await B.remove('studio_transactions', x.id); S.txns = S.txns.filter(y => y.id !== x.id); closeModal(); refresh(); })); };
  });
}
function openDeliverableForm(pid, d = null) {
  modal(`<h2 style="margin-top:0">${t('deliverable_title')}</h2><form id="df">
    <div class="field"><label>${t('deliverable_title')}</label><input name="title" required value="${esc(d?.title ?? '')}" placeholder="Highlight film, Edited photos, Reel…"></div>
    <div class="grid2"><div class="field"><label>${t('kind')}</label><select name="kind">${opt(KINDS, d?.kind || 'video', 'k_')}</select></div><div class="field"><label>${t('version')}</label><input name="version" type="number" min="1" value="${esc(d?.version ?? 1)}"></div></div>
    <div class="field"><label>${t('link')}</label><input name="link" type="url" value="${esc(d?.link ?? '')}" placeholder="https://"></div>
    <div class="row">${d ? `<button type="button" class="btn danger" id="del">${t('delete')}</button>` : ''}<span class="spacer"></span><button type="button" class="btn" data-close>${t('cancel')}</button><button class="btn primary">${t('save')}</button></div></form>`, (l) => {
    $('#df', l).onsubmit = (e) => {
      e.preventDefault(); const f = e.target; const link = f.elements.link.value.trim();
      const row = { title: f.elements.title.value.trim(), kind: f.elements.kind.value, version: Number(f.elements.version.value || 1), link: link ? safeLink(link) : null };
      guard(async () => { if (d) { const r = await B.update('studio_deliverables', d.id, row); S.deliverables[S.deliverables.findIndex(y => y.id === d.id)] = r; } else S.deliverables.push(await B.insert('studio_deliverables', { ...row, project_id: pid, sort: delivFor(pid).length })); closeModal(); refresh(); });
    };
    const del = $('#del', l); if (del) del.onclick = () => { ask(t('confirm_delete'), { ok: t('delete'), danger: true }).then(y => y && guard(async () => { await B.remove('studio_deliverables', d.id); S.deliverables = S.deliverables.filter(y => y.id !== d.id); S.feedback = S.feedback.filter(y => y.deliverable_id !== d.id); closeModal(); refresh(); })); };
  });
}

/* ---------- project drawer ---------- */
function openProject(id) {
  S.openId = id; S.tab = 'details';
  const p = proj(id);
  if (p && p.brief_submitted_at && !p.onboarding?.brief_seen) B.update('studio_projects', id, { onboarding: { ...p.onboarding, brief_seen: true } }).then(r => { S.projects[S.projects.findIndex(x => x.id === id)] = r; }).catch(() => { });
  renderDrawer();
}
function closeDrawer() { S.openId = null; $('#layer').innerHTML = ''; renderView(); }
function renderDrawer() {
  const p = proj(S.openId); if (!p) return closeDrawer();
  const tabs = ['details', 'onboarding', 'deliverables', 'feedback', 'finances', 'client_page'];
  const body = { details: tabDetails, onboarding: tabOnboarding, deliverables: tabDeliverables, feedback: tabFeedback, finances: tabMoney, client_page: tabPortal }[S.tab](p);
  $('#layer').innerHTML = `<div class="overlay"><div class="drawer">
    <div class="drawer-h"><div style="flex:1;min-width:0"><div class="row">${pillStage(p.stage)}<span class="pill">${esc(t('status_' + p.status))}</span><span class="pill">${esc(t('svc_' + p.service))}</span></div><h2 style="margin-top:8px">${esc(p.title)}</h2><div class="muted small">${esc(p.client_name)}${p.company ? ' · ' + esc(p.company) : ''}</div></div><button class="icon-btn" id="x">✕</button></div>
    <div class="tabs">${tabs.map(k => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${esc(t(k))}</button>`).join('')}</div>
    <div id="tabbody">${body}</div></div></div>`;
  const ov = $('#layer .overlay'); ov.onclick = (e) => { if (e.target === ov) closeDrawer(); };
  $('#x').onclick = closeDrawer;
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; renderDrawer(); });
  wireTab(p);
}
function tabDetails(p) {
  const b = p.brief || {};
  const briefKeys = ['goal', 'when', 'where', 'must', 'refs', 'deliver', 'contact'];
  return `<form id="pf"><div class="grid2"><div class="field"><label>${t('leads')}</label><select name="stage">${opt(STAGES, p.stage, 'stage_')}</select></div><div class="field"><label>${t('production')}</label><select name="status">${opt(STATUSES, p.status, 'status_')}</select></div></div>
  ${projectFields(p)}
  ${p.stage === 'lost' ? `<div class="field"><label>${t('lost_reason')}</label><input name="lost_reason" value="${esc(p.lost_reason)}"></div>` : ''}
  <div class="row"><button type="button" class="btn danger" id="delp">${t('delete')}</button><span class="spacer"></span>${p.phone ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${esc(String(p.phone).replace(/[^\d]/g, ''))}">WhatsApp</a>` : ''}<button class="btn primary">${t('save')}</button></div></form>
  <div class="section-t">${t('brief')}</div>
  ${p.brief ? `<div class="card">${briefKeys.filter(k => b[k]).map(k => `<div class="field"><label>${esc(t('b_' + k))}</label><div>${esc(b[k])}</div></div>`).join('')}<div class="muted small">${esc(fmtDateTime(p.brief_submitted_at))}</div></div>` : `<div class="muted small">${t('brief_none')}</div>`}`;
}
function tabOnboarding(p) {
  return `<div class="bar" style="margin-bottom:8px"><i style="width:${Math.round(obDone(p) / OB.length * 100)}%"></i></div>${OB.map(k => `<label class="check ${p.onboarding?.[k] ? 'done' : ''}"><input type="checkbox" data-obd="${k}" ${p.onboarding?.[k] ? 'checked' : ''}><span>${esc(t('ob_' + k))}</span></label>`).join('')}
  <p class="muted small">${esc(t('p_terms', { n: p.revision_limit, d: p.delivery_days }))}${Number(p.price) ? ' · ' + esc(t('deposit_pct')) + ' ' + p.deposit_pct + '% = ' + esc(money(p.price * p.deposit_pct / 100, p.currency)) : ''}</p>`;
}
function tabDeliverables(p) {
  const ds = delivFor(p.id);
  return `<div class="row" style="margin-bottom:12px"><span class="muted small">${esc(t('p_terms', { n: p.revision_limit, d: p.delivery_days }))}</span><span class="spacer"></span><button class="btn primary sm" id="addd">+ ${t('add')}</button></div>
  ${ds.map(d => `<div class="card" style="margin-bottom:10px"><div class="row"><div style="flex:1;min-width:0"><b>${esc(d.title)}</b> <span class="mono small muted">v${d.version}</span><div class="muted small">${esc(t('k_' + d.kind))} · ${esc(t('rounds'))} ${esc(t('rounds_of', { a: d.rounds_used, b: p.revision_limit }))}</div></div>${pillD(d.status)}</div>
    ${d.link ? `<div class="small" style="margin-top:6px;word-break:break-all"><a href="${esc(d.link)}" target="_blank" rel="noopener">${esc(d.link)}</a></div>` : ''}
    <div class="row" style="margin-top:10px"><button class="btn sm" data-ed="${d.id}">${t('edit')}</button>
    ${d.status === 'in_progress' ? `<button class="btn sm primary" data-ready="${d.id}">${t('send_review')}</button>` : ''}
    ${d.status === 'changes' ? `<button class="btn sm primary" data-newv="${d.id}">${t('new_version')} (v${d.version + 1})</button>` : ''}</div></div>`).join('') || `<div class="empty">${t('nothing')}</div>`}`;
}
function tabFeedback(p) {
  const fb = S.feedback.filter(f => f.project_id === p.id).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const ds = delivFor(p.id);
  const label = (f) => ({ approve: '✓ ' + t('p_approve'), changes: '↺ ' + t('p_changes'), comment: '' })[f.kind];
  return `<div class="thread">${fb.map(f => { const d = ds.find(x => x.id === f.deliverable_id); return `<div class="msg ${f.author}"><div class="who">${esc(f.author === 'client' ? p.client_name : t('studio'))} · ${esc(d?.title || '')}${f.version ? ' v' + f.version : ''} · ${esc(fmtDateTime(f.created_at))}</div>${label(f) ? `<b>${esc(label(f))}</b><br>` : ''}${esc(f.message || '')}</div>`; }).join('') || `<div class="empty">${t('nothing')}</div>`}</div>
  ${ds.length ? `<form id="rf" style="margin-top:14px"><div class="field"><label>${t('reply')}</label><select name="d">${ds.map(d => `<option value="${d.id}">${esc(d.title)}</option>`).join('')}</select></div><div class="field"><textarea name="m" required maxlength="3000"></textarea></div><div class="row"><span class="spacer"></span><button class="btn primary">${t('send')}</button></div></form>` : ''}`;
}
function tabMoney(p) {
  const tx = S.txns.filter(x => x.project_id === p.id).sort((a, b) => a.date.localeCompare(b.date));
  const paid = paidFor(p.id), exp = tx.filter(x => x.kind === 'expense' && x.status === 'paid').reduce((a, x) => a + Number(x.amount), 0);
  return `<div class="stats"><div class="stat"><div class="k">${t('price')}</div><div class="v" style="font-size:18px">${esc(money(p.price, p.currency))}</div></div><div class="stat"><div class="k">${t('collected')}</div><div class="v gold" style="font-size:18px">${esc(money(paid, p.currency))}</div></div><div class="stat"><div class="k">${t('remaining')}</div><div class="v" style="font-size:18px">${esc(money(Number(p.price) - paid, p.currency))}</div></div><div class="stat"><div class="k">${t('profit')}</div><div class="v" style="font-size:18px">${esc(money(paid - exp, p.currency))}</div></div></div>
  <div class="row" style="margin-bottom:8px"><span class="spacer"></span><button class="btn sm primary" id="addt">+ ${t('add_txn')}</button></div>
  <table><tbody>${tx.map(x => `<tr data-txnd="${x.id}" style="cursor:pointer"><td class="mono small">${esc(fmtDate(x.date))}</td><td>${esc(x.category || '')} ${x.status === 'due' ? `<span class="pill gold">${t('due')}</span>` : ''}</td><td class="num" style="color:${x.kind === 'income' ? 'var(--ok)' : 'var(--rec)'}">${x.kind === 'income' ? '+' : '−'}${esc(money(x.amount, x.currency))}</td></tr>`).join('') || `<tr><td class="empty">${t('nothing')}</td></tr>`}</tbody></table>`;
}
function tabPortal(p) {
  const url = portalUrl(p);
  const wa = t('wa_msg', { name: p.client_name.split(' ')[0], title: p.title, link: url });
  return p.portal_enabled ? `<div class="card"><div class="row"><span class="pill green">● ${t('portal_on')}</span><span class="spacer"></span><button class="btn sm" id="poff">${t('turn_off')}</button></div>
    <div class="field" style="margin-top:12px"><input readonly value="${esc(url)}" onclick="this.select()"></div>
    <div class="row"><button class="btn primary sm" id="cpl">${t('copy_link')}</button><button class="btn sm" id="cpw">${t('copy_wa')}</button><a class="btn sm" href="${esc(url)}" target="_blank" rel="noopener">${t('open_page')}</a>${p.phone ? `<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/${esc(String(p.phone).replace(/[^\d]/g, ''))}?text=${encodeURIComponent(wa)}">WhatsApp ↗</a>` : ''}<span class="spacer"></span><button class="btn sm" id="newt">${t('new_link')}</button></div></div>`
    : `<div class="card"><p class="muted">${t('portal_off')}</p><button class="btn primary" id="pon">${t('turn_on')}</button></div>`;
}
function wireTab(p) {
  const pf = $('#pf'); if (pf) {
    wirePackage(pf);
    pf.onsubmit = (e) => { e.preventDefault(); const f = e.target; const patch = { ...readProject(f), stage: f.elements.stage.value, status: f.elements.status.value }; if (f.elements.lost_reason) patch.lost_reason = f.elements.lost_reason.value.trim() || null; guard(async () => { await patchProject(p.id, patch); toast(t('saved')); }); };
    $('#delp').onclick = () => { ask(t('confirm_delete'), { ok: t('delete'), danger: true }).then(y => y && guard(async () => { await B.remove('studio_projects', p.id); S.projects = S.projects.filter(x => x.id !== p.id); S.deliverables = S.deliverables.filter(x => x.project_id !== p.id); S.feedback = S.feedback.filter(x => x.project_id !== p.id); S.txns.forEach(x => { if (x.project_id === p.id) x.project_id = null; }); closeDrawer(); toast(t('deleted')); })); };
  }
  document.querySelectorAll('[data-obd]').forEach(c => c.onchange = () => guard(() => patchProject(p.id, { onboarding: { ...p.onboarding, [c.dataset.obd]: c.checked } })));
  const addd = $('#addd'); if (addd) addd.onclick = () => openDeliverableForm(p.id);
  document.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => openDeliverableForm(p.id, S.deliverables.find(d => d.id === b.dataset.ed)));
  const setD = async (id, patch) => { const r = await B.update('studio_deliverables', id, patch); S.deliverables[S.deliverables.findIndex(d => d.id === id)] = r; };
  document.querySelectorAll('[data-ready]').forEach(b => b.onclick = () => guard(async () => { await setD(b.dataset.ready, { status: 'ready' }); if (!['review', 'delivered', 'done'].includes(p.status)) await patchProject(p.id, { status: 'review' }); else refresh(); }));
  document.querySelectorAll('[data-newv]').forEach(b => b.onclick = () => { const d = S.deliverables.find(x => x.id === b.dataset.newv); ask(t('new_version') + ' (v' + (d.version + 1) + ') · ' + t('link'), { input: d.link || '', ok: t('send_review') }).then(link => { if (link === null) return; guard(async () => { await setD(d.id, { version: d.version + 1, status: 'ready', link: link.trim() ? safeLink(link.trim()) : d.link }); await patchProject(p.id, { status: 'review' }); }); }); });
  const rf = $('#rf'); if (rf) rf.onsubmit = (e) => { e.preventDefault(); const f = e.target; const d = S.deliverables.find(x => x.id === f.elements.d.value); guard(async () => { S.feedback.push(await B.insert('studio_feedback', { project_id: p.id, deliverable_id: d.id, author: 'studio', kind: 'comment', message: f.elements.m.value.trim(), version: d.version })); renderDrawer(); }); };
  const addt = $('#addt'); if (addt) addt.onclick = () => openTxnForm(null, p.id);
  document.querySelectorAll('[data-txnd]').forEach(r => r.onclick = () => openTxnForm(S.txns.find(x => x.id === r.dataset.txnd)));
  const pon = $('#pon'); if (pon) pon.onclick = () => guard(() => patchProject(p.id, { portal_enabled: true }));
  const poff = $('#poff'); if (poff) poff.onclick = () => guard(() => patchProject(p.id, { portal_enabled: false }));
  const cpl = $('#cpl'); if (cpl) cpl.onclick = () => { copy(portalUrl(p)); if (!p.onboarding?.portal) patchProject(p.id, { onboarding: { ...p.onboarding, portal: true } }); };
  const cpw = $('#cpw'); if (cpw) cpw.onclick = () => copy(t('wa_msg', { name: p.client_name.split(' ')[0], title: p.title, link: portalUrl(p) }));
  const newt = $('#newt'); if (newt) newt.onclick = () => { ask(t('new_link') + '?', { ok: t('new_link') }).then(y => y && guard(async () => { const r = await B.newToken(p.id); S.projects[S.projects.findIndex(x => x.id === p.id)] = r; refresh(); })); };
}

/* ---------- settings ---------- */
function openSettings() {
  modal(`<h2 style="margin-top:0">${t('settings')}</h2>
    <div class="field"><label>${t('price_list')}</label><div class="list">${(CONFIG.RATES || []).map(r => `<div class="it" style="cursor:default"><div style="flex:1">${esc(rateName(r))}</div><span class="mono">${esc(money(r.price, 'EGP'))}${r.unit === 'hour' ? ' ' + esc(t('per_hour')) : ''}</span></div>`).join('')}</div><div class="muted small">js/config.js · RATES</div></div>
    <div class="field"><label>${t('language')}</label><div class="row"><button class="btn ${getLang() === 'en' ? 'primary' : ''}" data-l="en">English</button><button class="btn ${getLang() === 'ar' ? 'primary' : ''}" data-l="ar">العربية</button></div></div>
    <div class="field"><button class="btn" id="exp">⬇ ${t('export')}</button></div>
    ${B.demo ? `<div class="field"><button class="btn" id="rst">${t('reset_demo')}</button></div>` : ''}
    <div class="row"><button class="btn danger" id="so">${t('signout')}</button><span class="spacer"></span><button class="btn" data-close>${t('close')}</button></div>`, (l) => {
    l.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { setLang(b.dataset.l); closeModal(); renderShell(); });
    $('#exp', l).onclick = () => { const blob = new Blob([JSON.stringify({ exported_at: new Date().toISOString(), projects: S.projects, deliverables: S.deliverables, feedback: S.feedback, transactions: S.txns }, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'studio-os-backup-' + today() + '.json'; a.click(); };
    const r = $('#rst', l); if (r) r.onclick = () => { B.reset(); location.reload(); };
    $('#so', l).onclick = () => guard(async () => { await B.signOut(); location.reload(); });
  });
}

boot().catch(e => { console.error(e); app().innerHTML = `<div class="login"><div class="card"><b>Studio OS</b><p class="muted">${esc(e.message)}</p></div></div>`; });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
