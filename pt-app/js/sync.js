// Keeps the app's data in the signed-in trainer's private store when the
// app runs as a published Claude artifact (capabilities: db + user).
// Each client, session, booking and saved routine is its own document in
// data/users/<id>/, which nobody else on the artifact can read.
// Without that store (opened as a plain file, signed out) the app keeps
// working from this device's storage only.
import * as store from './store.js';

const status = { mode: 'connecting', message: 'Connecting to your account…' };
const statusListeners = new Set();
export const syncStatus = () => status;
export function onStatus(fn) { statusListeners.add(fn); return () => statusListeners.delete(fn); }
function setStatus(mode, message) {
  status.mode = mode; status.message = message;
  for (const fn of statusListeners) fn(status);
}

/* ---------- data object <-> documents ---------- */
// Stable JSON (sorted keys) so the same data always compares equal.
const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']'
  : v && typeof v === 'object' ? '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}'
  : JSON.stringify(v ?? null);
const enc = s => String(s).replace(/[^A-Za-z0-9_\-~@+]/g, c => '.' + c.charCodeAt(0).toString(16) + '.');

function toDocs(db) {
  const out = new Map();
  for (const c of db.clients || []) {
    const { sessions = [], ...rest } = c;
    out.set('c~' + enc(c.id), canon({ kind: 'client', body: rest }));
    for (const s of sessions) out.set('s~' + enc(c.id) + '~' + enc(s.id), canon({ kind: 'session', client: c.id, body: s }));
  }
  for (const e of db.events || []) out.set('e~' + enc(e.id), canon({ kind: 'event', body: e }));
  for (const r of db.routines || []) out.set('r~' + enc(r.id), canon({ kind: 'routine', body: r }));
  return out;
}

function fromDocs(map) {
  const items = [...map].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => JSON.parse(v));
  const by = k => items.filter(x => x.kind === k).map(x => x.body);
  const clients = by('client').map(c => ({ ...c, sessions: [] }));
  const cmap = new Map(clients.map(c => [c.id, c]));
  for (const s of items.filter(x => x.kind === 'session')) cmap.get(s.client)?.sessions.push(s.body);
  return { clients, events: by('event'), routines: by('routine') };
}

/* ---------- writer: one write at a time per document ---------- */
let coll = null;
let synced = new Map();     // what the store holds, as far as we know
const pending = new Map();  // doc id → JSON string, or null to delete
let running = false;

function queue(db) {
  if (!coll) return;
  const want = toDocs(db);
  for (const [id, v] of want) if (synced.get(id) !== v) pending.set(id, v);
  for (const id of synced.keys()) if (!want.has(id)) pending.set(id, null);
  pump();
}

async function pump() {
  if (running) return;
  running = true;
  try {
    while (pending.size) {
      setStatus('saving', 'Saving…');
      const [id, v] = pending.entries().next().value;
      pending.delete(id);
      if (synced.get(id) === v || (v == null && !synced.has(id))) continue;
      try {
        await write(id, v);
      } catch (e) {
        if (e?.code === 'unavailable') {
          await new Promise(r => setTimeout(r, 800 + Math.random() * 1200));
          try { await write(id, v); continue; } catch (e2) { e = e2; }
        }
        if (!pending.has(id)) pending.set(id, v); // keep it for the next try
        setStatus('error', e?.code === 'quota_exceeded' ? 'Storage is full: some changes were not saved.' : 'Changes are saved on this device; your account could not be reached.');
        running = false;
        setTimeout(pump, 15000);
        return;
      }
    }
    setStatus('synced', 'Saved to your Claude account');
  } finally { running = false; }
}

async function write(id, v) {
  if (v == null) await coll.doc(id).delete(); else await coll.doc(id).set(JSON.parse(v));
  if (v == null) synced.delete(id); else synced.set(id, v);
}

/* ---------- start up ---------- */
export async function startSync({ onRemoteChange } = {}) {
  const baseline = toDocs(store.loadAll()); // this device's data before the account answered
  store.onSave(queue);
  const c = window.claude;
  if (!c?.use) { setStatus('local', 'Saved on this device only'); return; }
  const timer = setTimeout(() => { if (status.mode === 'connecting') setStatus('local', 'Saved on this device only (your account could not be reached yet)'); }, 12000);
  let db, user;
  try { [db, user] = await Promise.all([c.use('db'), c.use('user')]); } catch { db = null; }
  const uid = db && user ? await user.id().catch(() => null) : null;
  if (!db || !uid) { clearTimeout(timer); setStatus('local', 'Saved on this device only: open the app in Claude while signed in to keep clients in your account'); return; }
  const collection = db.collection('data/users/' + uid);

  let first = true;
  collection.onSnapshot(snap => {
    if (snap.metadata.fromCache && first) return; // wait for what the store really holds
    const remote = new Map(snap.docs.map(d => [d.id, canon(d.data())]));
    if (first) {
      first = false; clearTimeout(timer);
      coll = collection;
      const local = toDocs(store.loadAll());
      const merged = new Map(remote);
      // Keep anything changed on this device before the account answered, and
      // everything on this device when the account is still empty (first use).
      for (const [id, v] of local) if (!remote.size || baseline.get(id) !== v) merged.set(id, v);
      for (const id of baseline.keys()) if (!local.has(id) && remote.size) merged.delete(id);
      synced = remote;
      const data = fromDocs(merged);
      store.replaceAll(data);
      queue(data);
      if (!pending.size) setStatus('synced', 'Saved to your Claude account');
      onRemoteChange?.();
      return;
    }
    if (snap.metadata.hasPendingWrites || pending.size || running) return;
    // A change from another device.
    const changed = remote.size !== synced.size || [...remote].some(([id, v]) => synced.get(id) !== v);
    if (!changed) return;
    synced = remote;
    store.replaceAll(fromDocs(remote));
    onRemoteChange?.();
  }, e => {
    clearTimeout(timer);
    if (first) setStatus('local', 'Saved on this device only (your account is not available here)');
    else setStatus('error', 'Live updates stopped: changes stay on this device until you reopen the app.');
  });
}
