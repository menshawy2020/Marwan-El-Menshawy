// Studio OS — client page (no login; opened from a private link)
import { t, esc, money, fmtDate, fmtDateTime, getLang, setLang, applyDir, embedUrl, safeLink } from './i18n.js';
import { CONFIG } from './config.js';
import { getBackend } from './data.js';

const STEPS = ['brief', 'planning', 'shoot', 'editing', 'review', 'delivered'];
const token = new URLSearchParams(location.search).get('t') || location.hash.replace(/^#/, '') || '';
const root = document.getElementById('app');
let B, P, busy = false;

function toast(msg) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; document.body.appendChild(el); setTimeout(() => el.remove(), 2600); }

async function load() {
  applyDir();
  B = await getBackend();
  try { P = await B.portal.get(token); } catch (e) { P = null; }
  render();
}

function header() {
  return `<header><div><div class="row"><span class="rec">REC</span><span class="tc">${esc(CONFIG.STUDIO_SUB)}</span></div><b style="font-size:17px">${esc(CONFIG.STUDIO_NAME)}</b></div>
  <button class="btn sm" id="lg">${getLang() === 'ar' ? 'English' : 'العربية'}</button></header>`;
}

function render() {
  if (!P) {
    root.innerHTML = `<div class="portal grain">${header()}<div class="card viewfinder"><p>${esc(t('p_invalid'))}</p></div></div>`;
    wireLang(); return;
  }
  const stepIdx = Math.max(0, STEPS.indexOf(P.status === 'done' ? 'delivered' : P.status));
  const fb = P.feedback || [];
  const briefKeys = ['goal', 'when', 'where', 'must', 'refs', 'deliver', 'contact'];
  root.innerHTML = `<div class="portal grain">${header()}
  ${B.demo ? `<div class="demo-banner">${esc(t('demo_banner'))}</div>` : ''}
  <div class="card viewfinder">
    <div class="muted small">${esc(t('p_welcome'))}</div>
    <h1 style="margin:4px 0 2px;font-size:24px">${esc(P.title)}</h1>
    <div class="muted small">${esc(P.client_name)}${P.shoot_date ? ' · ' + esc(fmtDate(P.shoot_date)) : ''}${P.location ? ' · ' + esc(P.location) : ''}</div>
    <div class="section-t" style="margin-top:18px">${esc(t('p_progress'))}</div>
    <div class="steps">${STEPS.map((s, i) => `<div class="${i <= stepIdx ? 'on' : ''}"></div>`).join('')}</div>
    <div class="steps-l">${STEPS.map((s, i) => `<span style="${i === stepIdx ? 'color:var(--accent)' : ''}">${esc(t('status_' + s))}</span>`).join('')}</div>
    <p class="muted small" style="margin-bottom:0">${esc(t('p_terms', { n: P.revision_limit, d: P.delivery_days }))}</p>
  </div>

  <div class="section-t">${esc(t('p_brief_t'))}</div>
  ${P.brief_submitted_at
    ? `<div class="card"><div class="pill green">✓ ${esc(t('p_brief_thanks'))}</div>${briefKeys.filter(k => P.brief?.[k]).map(k => `<div class="field" style="margin-top:10px"><label>${esc(t('b_' + k))}</label><div>${esc(P.brief[k])}</div></div>`).join('')}</div>`
    : `<form class="card" id="bf">${briefKeys.map(k => `<div class="field"><label>${esc(t('b_' + k))}</label>${['must', 'refs', 'deliver'].includes(k) ? `<textarea name="${k}" maxlength="1000"></textarea>` : `<input name="${k}" maxlength="300">`}</div>`).join('')}<button class="btn primary">${esc(t('p_brief_send'))}</button></form>`}

  <div class="section-t">${esc(t('p_items'))}</div>
  ${(P.deliverables || []).map(d => item(d, fb.filter(f => f.deliverable_id === d.id))).join('') || `<div class="card muted">${esc(t('p_none_yet'))}</div>`}
  <div class="tc" style="text-align:center;margin-top:30px">© ${new Date().getFullYear()} ${esc(CONFIG.STUDIO_NAME)}</div>
  </div>`;
  wire();
}

function item(d, fb) {
  const emb = embedUrl(d.link); const link = safeLink(d.link);
  const used = d.rounds_used >= P.revision_limit;
  const fee = Number(P.extra_round_fee) ? money(P.extra_round_fee, P.currency) : '—';
  let state = '';
  if (d.status === 'approved') state = `<span class="pill green">✓ ${esc(t('p_approved'))}</span>`;
  else if (d.status === 'ready') state = `<span class="pill gold">● ${esc(t('p_review_now'))}</span>`;
  else state = `<span class="pill">${esc(t('p_waiting'))}</span>`;
  return `<div class="card" style="margin-bottom:12px">
    <div class="row"><div style="flex:1;min-width:0"><b>${esc(d.title)}</b> <span class="mono small muted">v${d.version}</span><div class="muted small">${esc(t('k_' + d.kind))} · ${esc(t('p_round', { a: d.rounds_used, b: P.revision_limit }))}</div></div>${state}</div>
    ${d.status !== 'in_progress' && emb ? `<div class="embed"><iframe src="${esc(emb)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>` : ''}
    ${d.status !== 'in_progress' && link ? `<a class="btn sm" style="margin-top:8px" href="${esc(link)}" target="_blank" rel="noopener">${esc(t('p_open'))} ↗</a>` : ''}
    ${d.status === 'ready' ? `<div class="row" style="margin-top:12px"><button class="btn ok" data-approve="${d.id}">✓ ${esc(t('p_approve'))}</button>${used ? '' : `<button class="btn" data-changes="${d.id}">↺ ${esc(t('p_changes'))}</button>`}</div>
      ${used ? `<p class="small" style="color:var(--warn)">${esc(t('p_rounds_used', { b: P.revision_limit, fee }))}</p>` : ''}
      <form class="hidden" data-cf="${d.id}" style="margin-top:10px"><textarea name="m" required maxlength="3000" placeholder="${esc(t('p_changes_ph'))}"></textarea><div class="row" style="margin-top:8px"><span class="spacer"></span><button class="btn primary">${esc(t('p_send_changes'))}</button></div></form>` : ''}
    ${fb.length ? `<div class="section-t" style="margin-top:16px">${esc(t('p_history'))}</div><div class="thread">${fb.map(f => `<div class="msg ${f.author === 'studio' ? 'studio' : ''}"><div class="who">${esc(f.author === 'studio' ? CONFIG.STUDIO_NAME : P.client_name)} · v${esc(f.version ?? '')} · ${esc(fmtDateTime(f.created_at))}</div>${f.kind === 'approve' ? `<b>✓ ${esc(t('p_approve'))}</b>` : ''}${f.kind === 'changes' ? `<b>↺ ${esc(t('p_changes'))}</b><br>` : ''}${esc(f.message || '')}</div>`).join('')}</div>` : ''}
    <form data-msg="${d.id}" style="margin-top:10px"><div class="row"><input name="m" maxlength="3000" placeholder="${esc(t('p_comment_ph'))}" style="flex:1"><button class="btn sm">${esc(t('send'))}</button></div></form>
  </div>`;
}

async function act(fn) {
  if (busy) return; busy = true;
  try { P = await fn(); render(); }
  catch (e) { toast(e.message === 'ROUNDS_USED' ? t('p_rounds_used', { b: P.revision_limit, fee: money(P.extra_round_fee, P.currency) }) : e.message); }
  finally { busy = false; }
}
function wireLang() { document.getElementById('lg').onclick = () => { setLang(getLang() === 'ar' ? 'en' : 'ar'); render(); }; }
function wire() {
  wireLang();
  const bf = document.getElementById('bf');
  if (bf) bf.onsubmit = (e) => { e.preventDefault(); const brief = {}; new FormData(bf).forEach((v, k) => { v = String(v).trim(); if (v) brief[k] = v; }); act(() => B.portal.brief(token, brief)); };
  root.querySelectorAll('[data-approve]').forEach(b => b.onclick = () => act(() => B.portal.respond(token, b.dataset.approve, 'approve', null)));
  root.querySelectorAll('[data-changes]').forEach(b => b.onclick = () => { root.querySelector(`[data-cf="${b.dataset.changes}"]`).classList.toggle('hidden'); });
  root.querySelectorAll('[data-cf]').forEach(f => f.onsubmit = (e) => { e.preventDefault(); act(() => B.portal.respond(token, f.dataset.cf, 'changes', f.elements.m.value)); });
  root.querySelectorAll('[data-msg]').forEach(f => f.onsubmit = (e) => { e.preventDefault(); if (!f.elements.m.value.trim()) return; act(() => B.portal.respond(token, f.dataset.msg, 'comment', f.elements.m.value)); });
}

load();
