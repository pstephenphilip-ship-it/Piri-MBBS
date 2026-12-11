// Works out a client's alerts, special considerations and exercise warnings
// from their details, health step and latest assessment.
import { CONDITION_BY_ID } from './considerations.js';
import { STEPS, parqAnyYes, parqAnswered, parqCleared } from './intake.js';
import { ageFrom } from '../ui.js';

/** Most recent assessment record, or null. */
export function latestAssessment(client) {
  const k = a => (a.date || '') + (a.created || a.savedAt || '');
  return (client.assessments || []).slice().sort((a, b) => k(b).localeCompare(k(a)))[0] || null;
}

/** Condition ids that apply to a client (ticked + automatic). */
export function conditionIds(client) {
  const ids = new Set(client.health?.values?.conditions || []);
  const age = ageFrom(client.dob);
  if (age != null && age < 18) ids.add('young');
  if (age != null && age >= 65) ids.add('older');
  const a = latestAssessment(client)?.values || {};
  if (+a.bpSys >= 140 || +a.bpDia >= 90) ids.add('hypertension');
  return [...ids].filter(id => CONDITION_BY_ID[id]);
}

/**
 * alerts: [{ level: 'refer'|'caution', text }]
 * conditions: condition objects
 * avoid / caution: Map(exerciseId → [condition labels])
 */
export function screening(client) {
  const alerts = [];
  const hv = client.health?.values;
  if (!hv || !parqAnswered(hv)) alerts.push({ level: 'refer', text: 'PAR-Q not completed: screen before the first session.' });
  else if (parqAnyYes(hv) && !parqCleared(hv)) alerts.push({ level: 'refer', text: 'PAR-Q has a "Yes" answer and medical clearance is not recorded. Get clearance before training.' });
  if (!client.consent) alerts.push({ level: 'caution', text: 'Consent not signed yet.' });

  const a = latestAssessment(client)?.values || {};
  const s = +a.bpSys, d = +a.bpDia;
  if (s >= 180 || d >= 110) alerts.push({ level: 'refer', text: `Last blood pressure ${s}/${d}: do not exercise; refer to GP.` });
  else if (s >= 160 || d >= 100) alerts.push({ level: 'refer', text: `Last blood pressure ${s}/${d}: GP clearance needed before training.` });

  const v = hv || {}, conds = v.conditions || [];
  if (v.clearance === 'Requested') alerts.push({ level: 'refer', text: 'Specialist / medical clearance requested but not yet received.' });
  if (v.clearance === 'Obtained with restrictions') alerts.push({ level: 'caution', text: 'Cleared with restrictions: see the health details.' });
  if (conds.includes('postnatal') && v.check === 'Not yet') alerts.push({ level: 'refer', text: 'Postnatal check (6–8 weeks) not done yet: gentle activity only.' });
  if (conds.includes('postnatal') && v.pelvic && v.pelvic !== 'None') alerts.push({ level: 'caution', text: 'Pelvic floor symptoms: no high impact; follow pelvic health physio advice.' });
  if (conds.includes('pregnant') && +v.weeks >= 16) alerts.push({ level: 'caution', text: `${v.weeks} weeks pregnant: avoid lying flat on the back for long.` });

  const conditions = conditionIds(client).map(id => CONDITION_BY_ID[id]);
  for (const c of conditions) if (c.level === 'refer' && !['Obtained', 'Obtained with restrictions'].includes(v.clearance)) {
    alerts.push({ level: 'caution', text: `${c.label}: ${c.refer || 'specialist or medical guidance recommended.'}` });
  }

  const avoid = new Map(), caution = new Map();
  const add = (m, id, label) => { if (!m.has(id)) m.set(id, []); m.get(id).push(label); };
  for (const c of conditions) {
    c.avoidEx.forEach(id => add(avoid, id, c.label));
    c.cautionEx.forEach(id => add(caution, id, c.label));
  }
  for (const id of avoid.keys()) caution.delete(id); // "avoid" wins
  return { alerts, conditions, avoid, caution };
}

/** Which intake steps are complete. */
export function setupStatus(client) {
  return STEPS.map(s => {
    const done = s.id === 'details' ? true
      : s.id === 'goal' ? !!client.goal?.primary
      : s.id === 'assessment' ? (client.assessments || []).length > 0
      : s.id === 'health' ? parqAnswered(client.health?.values)
      : !!client[s.id];
    return { ...s, done };
  });
}
