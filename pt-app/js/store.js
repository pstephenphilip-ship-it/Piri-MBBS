// Local persistence layer. Everything lives in localStorage for now so the
// skeleton works offline with zero backend. Swap these functions for API
// calls (Supabase, Firebase, your own server…) when you add accounts/sync —
// the views only talk to this module.
//
// NOTE: client records include health data (PAR-Q etc.). Before real use,
// move to an encrypted, access-controlled backend and check your local
// data-protection rules (e.g. UK GDPR for special-category health data).

const KEY = 'ptcoach.v1';

function load() {
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)) || { clients: [] }; }
  catch { db = { clients: [] }; }
  db.clients = db.clients.map(migrate);
  return db;
}

// Clients saved by the first version of the app kept everything under `forms`.
// Bring what still applies across to the current shape.
const OLD_GOALS = { 'Fat loss': 'fatloss', 'Muscle gain': 'muscle', Strength: 'strength', 'General fitness and health': 'health', 'Sport performance': 'sport', 'Rehab / pain-free movement': 'mobility', 'Manage a health condition': 'health', 'Event (e.g. 10 km, wedding)': 'fitness' };
function migrate(c) {
  if (!c.forms) return c;
  const { forms, ...rest } = c, at = x => x?.savedAt;
  const out = { ...rest };
  if (forms.consent) out.consent = { values: { ...forms.consent.values, signedName: forms.consent.values.name }, savedAt: at(forms.consent) };
  if (forms.lifestyle) out.lifestyle = forms.lifestyle;
  if (forms.parq || forms.considerations) {
    const p = forms.parq?.values || {}, k = forms.considerations?.values || {};
    const conditions = Object.entries(k).filter(([key]) => key.startsWith('cond_')).flatMap(([, v]) => v || []);
    out.health = { values: { ...k, ...p, parqDetails: p.details, parqClearance: p.clearance, clearance: k.clearance, condDetails: k.details, conditions }, savedAt: at(forms.parq) || at(forms.considerations) };
  }
  if (forms.goals?.values?.primary) out.goal = { primary: OLD_GOALS[forms.goals.values.primary] || 'health', secondary: [], why: forms.goals.values.why || '', success: forms.goals.values.success || '' };
  if (forms.assessment) out.assessments = [{ id: uid(), date: forms.assessment.values.date || (forms.assessment.savedAt || '').slice(0, 10), values: forms.assessment.values }];
  return out;
}
function save(db) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
  catch { return false; }
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function listClients() {
  return load().clients.slice().sort((a, b) => a.name.localeCompare(b.name));
}

export function getClient(id) {
  return load().clients.find(c => c.id === id) || null;
}

export function createClient(data) {
  const db = load();
  const client = { id: uid(), createdAt: new Date().toISOString(), notes: [], sessions: [], smartGoals: [], assessments: [], ...data };
  db.clients.push(client);
  save(db);
  return client;
}

export function updateClient(id, patch) {
  const db = load();
  const i = db.clients.findIndex(c => c.id === id);
  if (i < 0) return null;
  db.clients[i] = { ...db.clients[i], ...patch, updatedAt: new Date().toISOString() };
  save(db);
  return db.clients[i];
}

export function deleteClient(id) {
  const db = load();
  db.clients = db.clients.filter(c => c.id !== id);
  db.events = (db.events || []).filter(e => e.clientId !== id);
  save(db);
}

/** Save an intake section (consent, lifestyle, health) on a client. */
export function saveSection(clientId, key, values) {
  return updateClient(clientId, { [key]: { values, savedAt: new Date().toISOString() } });
}

/** Insert or update an assessment record { id?, date, values }. Returns it. */
export function saveAssessment(clientId, rec) {
  const c = getClient(clientId); if (!c) return null;
  const list = c.assessments || [];
  const now = new Date().toISOString();
  const r = { created: now, ...rec, id: rec.id || uid(), savedAt: now };
  const i = list.findIndex(x => x.id === r.id);
  updateClient(clientId, { assessments: i >= 0 ? list.map(x => x.id === r.id ? { ...x, ...r, created: x.created || r.created } : x) : [...list, r] });
  return r;
}
export function deleteAssessment(clientId, id) {
  const c = getClient(clientId); if (!c) return;
  updateClient(clientId, { assessments: (c.assessments || []).filter(x => x.id !== id) });
}
export const newId = uid;

export function addNote(clientId, text) {
  const c = getClient(clientId);
  if (!c) return null;
  const notes = [{ id: uid(), text, at: new Date().toISOString() }, ...(c.notes || [])];
  return updateClient(clientId, { notes });
}

export function deleteNote(clientId, noteId) {
  const c = getClient(clientId);
  if (!c) return null;
  return updateClient(clientId, { notes: c.notes.filter(n => n.id !== noteId) });
}

/* ---- Calendar events ----
   { id, clientId, type: 'training'|'checkup', date: 'YYYY-MM-DD', start: 'HH:MM',
     duration (min), focus, checkType, notes, status: 'Booked'|'Done'|'Cancelled'|'No-show', series } */
export function listEvents() {
  return (load().events || []).slice().sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
}
export function saveEvents(list) {
  const db = load(); db.events = db.events || [];
  for (const ev of list) {
    const i = db.events.findIndex(e => e.id === ev.id);
    if (i >= 0) db.events[i] = { ...db.events[i], ...ev };
    else db.events.push({ id: uid(), status: 'Booked', ...ev });
  }
  save(db);
}
export function deleteEvents(ids) {
  const db = load();
  db.events = (db.events || []).filter(e => !ids.includes(e.id));
  save(db);
}

/* ---- Custom routines (saved by the trainer; built-ins live in data/routines.js) ---- */
export function listCustomRoutines() { return load().routines || []; }
export function saveCustomRoutine(r) {
  const db = load(); db.routines = db.routines || [];
  const i = db.routines.findIndex(x => x.id === r.id);
  if (i >= 0) db.routines[i] = r; else db.routines.push(r);
  save(db); return r;
}
export function deleteCustomRoutine(id) {
  const db = load(); db.routines = (db.routines || []).filter(r => r.id !== id); save(db);
}

export function exportAll() {
  return JSON.stringify(load(), null, 2);
}
