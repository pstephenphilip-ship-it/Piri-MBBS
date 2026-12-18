// Ways of doing a static stretch in the cool-down: plain holds, developmental holds and the
// contraction-based techniques (PNF contract-relax, CRAC, reciprocal inhibition and MET).
// Written in our own words; doses are the usual fitness-industry ranges, not clinical ones.

export const STRETCH_METHODS = {
  maintenance: {
    name: 'Static: maintenance', short: 'Hold', dose: '10–15 s', partner: false,
    what: 'Ease into mild tension and hold.',
    cue: 'Ease into mild tension (no pain) and hold 10–15 s while breathing slowly.',
  },
  developmental: {
    name: 'Static: developmental', short: 'Develop', dose: '30 s+', partner: false,
    what: 'Hold, then ease further as the tension fades.',
    cue: 'Hold about 10 s; as the tension fades, ease a little further. Repeat for 30 s or more in total.',
  },
  ri: {
    name: 'Reciprocal inhibition (RI)', short: 'RI', dose: '3 × 6–10 s', partner: false,
    what: 'Contract the opposite muscle to move further into the stretch.',
    cue: 'At mild tension, the client contracts the opposite muscle to pull further into the stretch (e.g. lifting the leg higher with the hip flexors to stretch the hamstrings). Hold 6–10 s, relax, repeat 2–3 times.',
  },
  met: {
    name: 'MET (light contract-relax)', short: 'MET', dose: '3 rounds', partner: true,
    what: 'A gentle 10–20% push against your hand, then relax into new range.',
    cue: 'Take the muscle to the first point of tension. The client pushes gently into your hand (10–20% effort) for 5–10 s, breathing normally. Relax, breathe out, then ease into the new range. Repeat 2–3 times.',
  },
  cr: {
    name: 'PNF: contract-relax (CR)', short: 'CR', dose: '3 rounds', partner: true,
    what: 'Stretch, contract the stretched muscle, relax, stretch further.',
    cue: 'Stretch to mild tension. The client contracts the stretched muscle against your hand (about 20–50% effort, no movement) for 6–10 s. Relax 2–3 s, breathe out, then move into the new range and hold 10–15 s. Repeat 2–3 times.',
  },
  crac: {
    name: 'PNF: CRAC', short: 'CRAC', dose: '3 rounds', partner: true,
    what: 'Contract-relax, then contract the opposite muscle to go further.',
    cue: 'As contract-relax, but after the relax the client contracts the opposite muscle to move further into the stretch, then you hold the new range 10–15 s. Repeat 2–3 times.',
  },
};
export const STRETCH_ORDER = ['maintenance', 'developmental', 'ri', 'met', 'cr', 'crac'];

const DEEP = new Set(['developmental', 'ri', 'met', 'cr', 'crac']);           // aim to increase range
const CONTRACT = new Set(['met', 'cr', 'crac']);                              // push against the trainer

/**
 * For a client's condition ids: { block: Map(method → reason), warn: Map(method → note) }.
 * Blocked methods can't be picked; warnings are shown when they are.
 */
export function stretchAdvice(ids = []) {
  const has = x => ids.includes(x), block = new Map(), warn = new Map();
  const put = (m, set, text) => set.has(m) || set.set(m, text);
  for (const m of STRETCH_ORDER) {
    if (DEEP.has(m) && (has('pregnant') || has('postnatal'))) put(m, block, 'Pregnancy and postnatal: relaxin loosens joints, so stay with maintenance stretches in a comfortable range');
    if (DEEP.has(m) && has('hypermobility')) put(m, block, 'Hypermobility: don\'t push range; build strength and control instead');
    if (CONTRACT.has(m) && (has('hypertension') || has('heart') || has('betablockers'))) put(m, warn, 'Blood pressure or heart condition: keep the push light (MET level, 10–20%) and keep breathing, no breath-holding');
    if (DEEP.has(m) && has('osteoporosis')) put(m, warn, 'Osteoporosis: gentle pressure only, and no forced bending or twisting of the spine');
    if (DEEP.has(m) && has('recentinjury')) put(m, warn, 'Recent injury: not on or near the injured area until they have been cleared');
    if (DEEP.has(m) && (has('hipreplacement') || has('kneereplacement'))) put(m, warn, 'Joint replacement: stay within the movement limits they were given after surgery');
    if (CONTRACT.has(m) && has('young')) put(m, warn, 'Under 18: light effort, and a parent or guardian\'s consent for hands-on stretching');
  }
  return { block, warn };
}

/** The note shown for every partner-assisted stretch. */
export const PARTNER_NOTE = 'Hands-on: explain what you\'ll do and get their consent first, agree a stop signal, and move slowly. Mild tension only, never pain.';
