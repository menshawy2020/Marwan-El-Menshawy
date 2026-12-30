// Studio OS data layer: Supabase when live, browser storage in demo mode.
import { CONFIG, isDemo, store } from './config.js';

const TABLES = ['studio_projects', 'studio_deliverables', 'studio_feedback', 'studio_transactions'];
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now());
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(16).padStart(2, '0')).join('');
const nowIso = () => new Date().toISOString();
const ymd = (d) => d.toISOString().slice(0, 10);

/* ---------------- Supabase backend ---------------- */
async function supabaseBackend() {
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  const sb = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, { auth: { persistSession: true, storageKey: 'studioos-auth' } });
  const chk = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  return {
    demo: false,
    async session() { const { data } = await sb.auth.getSession(); return data.session; },
    async signIn(username, password) {
      const email = username.trim().toLowerCase() + '@' + CONFIG.LOGIN_DOMAIN;
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error('bad_login');
    },
    async signOut() { await sb.auth.signOut(); },
    async setupOpen() { const { data } = await sb.rpc('studio_setup_open'); return !!data; },
    async createAccount(username, password) { chk(await sb.rpc('studio_create_account', { p_username: username, p_password: password })); await this.signIn(username, password); },
    async list(table) { return chk(await sb.from(table).select('*').order('created_at', { ascending: true })); },
    async insert(table, row) { return chk(await sb.from(table).insert(row).select().single()); },
    async update(table, id, patch) { return chk(await sb.from(table).update(patch).eq('id', id).select().single()); },
    async remove(table, id) { chk(await sb.from(table).delete().eq('id', id)); },
    async newToken(id) { return this.update('studio_projects', id, { portal_token: token() }); },
    portal: {
      get: async (t) => chk(await sb.rpc('studio_portal_get', { p_token: t })),
      respond: async (t, d, a, m) => chk(await sb.rpc('studio_portal_respond', { p_token: t, p_deliverable: d, p_action: a, p_message: m || null })),
      brief: async (t, b) => chk(await sb.rpc('studio_portal_brief', { p_token: t, p_brief: b })),
    },
  };
}

/* ---------------- Demo backend (localStorage) ---------------- */
const KEY = 'studioos-demo-db-v2'; // v2: sample prices from Marwan's price list
function seed() {
  const d = (days) => { const x = new Date(); x.setDate(x.getDate() + days); return ymd(x); };
  const p = (o) => ({ id: uid(), company: '', email: '', phone: '', source: 'website', stage: 'new', status: 'brief', shoot_date: null, deadline: null, location: '', price: 0, currency: 'EGP', deposit_pct: 50, revision_limit: 2, extra_round_fee: 1500, delivery_days: 14, onboarding: {}, brief: null, brief_submitted_at: null, notes: '', lost_reason: '', portal_token: token(), portal_enabled: false, created_at: nowIso(), updated_at: nowIso(), ...o });
  const p1 = p({ title: 'Nour & Karim wedding, photo + video', client_name: 'Nour Hassan', phone: '+20 100 000 0000', service: 'event', source: 'instagram', stage: 'booked', status: 'review', shoot_date: d(-9), deadline: d(5), location: 'Cairo', price: 32500, onboarding: { brief: true, quote_sent: true, quote_ok: true, terms: true, deposit: true, plan: true, date: true, portal: true }, portal_enabled: true, brief: { goal: 'Wedding highlight film + photos', where: 'Cairo', must: 'First look, zaffa, family photos' }, brief_submitted_at: nowIso() });
  const p2 = p({ title: 'Zero Tech product launch', client_name: 'Omar Adel', company: 'Zero Tech', service: 'brand', source: 'referral', stage: 'booked', status: 'editing', shoot_date: d(-3), deadline: d(10), location: 'Studio, New Cairo', price: 20000, onboarding: { brief: true, quote_sent: true, quote_ok: true, terms: true, deposit: true, date: true }, portal_enabled: true });
  const p3 = p({ title: 'Annual conference coverage', client_name: 'Sara Mostafa', company: 'Delta Group', service: 'corporate', stage: 'booked', status: 'planning', shoot_date: d(12), deadline: d(20), location: 'Dubai', price: 20000, onboarding: { quote_sent: true, quote_ok: true } });
  const p4 = p({ title: 'Restaurant menu photos', client_name: 'Hany Fawzy', company: 'Charles Kitchen', service: 'product', stage: 'quoted', price: 20000 });
  const p5 = p({ title: 'Engagement shoot', client_name: 'Mariam Ali', service: 'event', source: 'website', stage: 'new', price: 11500, notes: 'Asked about a Friday in February, half day' });
  const p6 = p({ title: 'Company headshots', client_name: 'Youssef Nabil', company: 'Nile Bank', service: 'corporate', stage: 'contacted', price: 9000 });
  const d1 = { id: uid(), project_id: p1.id, title: 'Highlight film (4 min)', kind: 'video', link: '', version: 2, status: 'ready', rounds_used: 1, sort: 0, created_at: nowIso(), updated_at: nowIso() };
  const d2 = { id: uid(), project_id: p1.id, title: 'Edited photos (350)', kind: 'photos', link: '', version: 1, status: 'approved', rounds_used: 0, sort: 1, created_at: nowIso(), updated_at: nowIso() };
  const d3 = { id: uid(), project_id: p2.id, title: 'Launch film 60s', kind: 'video', link: '', version: 1, status: 'changes', rounds_used: 1, sort: 0, created_at: nowIso(), updated_at: nowIso() };
  const d4 = { id: uid(), project_id: p2.id, title: '3 Instagram reels', kind: 'reel', link: '', version: 1, status: 'in_progress', rounds_used: 0, sort: 1, created_at: nowIso(), updated_at: nowIso() };
  const f = (o) => ({ id: uid(), created_at: nowIso(), ...o });
  return {
    studio_projects: [p1, p2, p3, p4, p5, p6],
    studio_deliverables: [d1, d2, d3, d4],
    studio_feedback: [
      f({ project_id: p1.id, deliverable_id: d1.id, author: 'client', kind: 'changes', message: 'Can the intro be shorter? And please use the second song.', version: 1 }),
      f({ project_id: p1.id, deliverable_id: d1.id, author: 'studio', kind: 'comment', message: 'Done, version 2 is up with the shorter intro and the new song.', version: 2 }),
      f({ project_id: p1.id, deliverable_id: d2.id, author: 'client', kind: 'approve', message: null, version: 1 }),
      f({ project_id: p2.id, deliverable_id: d3.id, author: 'client', kind: 'changes', message: 'Logo should appear in the first 3 seconds.', version: 1 }),
    ],
    studio_transactions: [
      { id: uid(), project_id: p1.id, kind: 'income', category: 'Deposit', amount: 16250, currency: 'EGP', status: 'paid', date: d(-30), note: '', created_at: nowIso() },
      { id: uid(), project_id: p2.id, kind: 'income', category: 'Deposit', amount: 10000, currency: 'EGP', status: 'paid', date: d(-6), note: '', created_at: nowIso() },
      { id: uid(), project_id: p1.id, kind: 'income', category: 'Final payment', amount: 16250, currency: 'EGP', status: 'due', date: d(5), note: '', created_at: nowIso() },
      { id: uid(), project_id: p2.id, kind: 'expense', category: 'Second shooter', amount: 4000, currency: 'EGP', status: 'paid', date: d(-3), note: '', created_at: nowIso() },
      { id: uid(), project_id: null, kind: 'expense', category: 'Software', amount: 1200, currency: 'EGP', status: 'paid', date: d(-1), note: 'Music licence', created_at: nowIso() },
    ],
  };
}
function demoBackend() {
  let db;
  try { db = JSON.parse(store.get(KEY)); } catch { db = null; }
  if (!db || !TABLES.every(t => Array.isArray(db[t]))) { db = seed(); }
  const persist = () => store.set(KEY, JSON.stringify(db));
  persist();
  const find = (table, id) => db[table].find(r => r.id === id);
  const portalGet = (t) => {
    const p = db.studio_projects.find(x => x.portal_token === t && x.portal_enabled);
    if (!p) return null;
    return {
      title: p.title, client_name: p.client_name, service: p.service, status: p.status, shoot_date: p.shoot_date, deadline: p.deadline, location: p.location,
      revision_limit: p.revision_limit, extra_round_fee: p.extra_round_fee, currency: p.currency, delivery_days: p.delivery_days, brief: p.brief, brief_submitted_at: p.brief_submitted_at,
      deliverables: db.studio_deliverables.filter(d => d.project_id === p.id).sort((a, b) => (a.sort - b.sort)).map(({ id, title, kind, link, version, status, rounds_used }) => ({ id, title, kind, link, version, status, rounds_used })),
      feedback: db.studio_feedback.filter(f => f.project_id === p.id).sort((a, b) => a.created_at.localeCompare(b.created_at)).map(({ deliverable_id, author, kind, message, version, created_at }) => ({ deliverable_id, author, kind, message, version, created_at })),
    };
  };
  return {
    demo: true,
    async session() { return { user: { email: 'demo@' + CONFIG.LOGIN_DOMAIN } }; },
    async signIn() { }, async signOut() { store.del('studioos-demo-on'); location.href = location.pathname; },
    async setupOpen() { return false; }, async createAccount() { },
    async list(table) { return structuredClone(db[table]); },
    async insert(table, row) {
      const r = { id: uid(), created_at: nowIso(), ...row };
      if (table === 'studio_projects') Object.assign(r, { portal_token: token(), portal_enabled: false, onboarding: {}, updated_at: nowIso(), ...row });
      if (table === 'studio_deliverables') Object.assign(r, { version: 1, status: 'in_progress', rounds_used: 0, sort: 0, ...row });
      db[table].push(r); persist(); return structuredClone(r);
    },
    async update(table, id, patch) { const r = find(table, id); if (!r) throw new Error('Not found'); Object.assign(r, patch, { updated_at: nowIso() }); persist(); return structuredClone(r); },
    async remove(table, id) {
      db[table] = db[table].filter(r => r.id !== id);
      if (table === 'studio_projects') { db.studio_deliverables = db.studio_deliverables.filter(r => r.project_id !== id); db.studio_feedback = db.studio_feedback.filter(r => r.project_id !== id); db.studio_transactions.forEach(r => { if (r.project_id === id) r.project_id = null; }); }
      if (table === 'studio_deliverables') db.studio_feedback = db.studio_feedback.filter(r => r.deliverable_id !== id);
      persist();
    },
    async newToken(id) { return this.update('studio_projects', id, { portal_token: token() }); },
    reset() { db = seed(); persist(); },
    portal: {
      get: async (t) => structuredClone(portalGet(t)),
      respond: async (t, did, action, message) => {
        const p = db.studio_projects.find(x => x.portal_token === t && x.portal_enabled); if (!p) throw new Error('Link not valid');
        const d = db.studio_deliverables.find(x => x.id === did && x.project_id === p.id); if (!d) throw new Error('Item not found');
        const msg = (message || '').trim();
        if ((action === 'approve' || action === 'changes') && d.status !== 'ready') throw new Error('This item is not waiting for your review');
        if (action === 'changes') {
          if (!msg) throw new Error('Please describe the changes');
          if (d.rounds_used >= p.revision_limit) throw new Error('ROUNDS_USED');
          d.status = 'changes'; d.rounds_used += 1; if (['review', 'delivered'].includes(p.status)) p.status = 'editing';
        } else if (action === 'approve') d.status = 'approved';
        else if (!msg) throw new Error('Empty message');
        db.studio_feedback.push({ id: uid(), project_id: p.id, deliverable_id: d.id, author: 'client', kind: action, message: msg || null, version: d.version, created_at: nowIso() });
        persist(); return structuredClone(portalGet(t));
      },
      brief: async (t, b) => {
        const p = db.studio_projects.find(x => x.portal_token === t && x.portal_enabled); if (!p) throw new Error('Link not valid');
        p.brief = b; p.brief_submitted_at = nowIso(); p.onboarding = { ...p.onboarding, brief: true }; persist(); return structuredClone(portalGet(t));
      },
    },
  };
}

let backend;
export async function getBackend() {
  if (backend) return backend;
  if (isDemo()) { store.set('studioos-demo-on', '1'); backend = demoBackend(); }
  else backend = await supabaseBackend();
  return backend;
}
