export const CATEGORIES={
  rings:'Rings',tiles:'Tiles',beads:'Beads',discs:'Discs'
};
export const OUTCOMES=['recover','reject','held'];
export const MAX_BATCH=120;
export const MAX_QUARTERS=4;
export const TOTAL_KEYS=['input','recover','reject','held','plannedHeld','carry'];

function validQuarter(n) {
  return Number.isInteger(n)&&n>=0&&n<=MAX_QUARTERS;
}

export function parseBatch(text) {
  if (!/^\d{1,3}$/.test(String(text))) {
    throw new Error('Batch must be a whole number from 0 to 120.');
  }
  const n=Number(text);
  if (n>MAX_BATCH) throw new Error('Batch must be 0–120 tokens.');
  return n;
}

export function allowedShares(other) {
  if (!validQuarter(other)) throw new Error('Invalid companion share.');
  return [0,1,2,3,4].filter(n=>n+other<=MAX_QUARTERS);
}

export function partition(batch,recover,reject) {
  if (!Number.isInteger(batch)||batch<0||batch>MAX_BATCH) {
    throw new Error('Invalid bounded batch.');
  }
  if (!validQuarter(recover)||!validQuarter(reject)||recover+reject>MAX_QUARTERS) {
    throw new Error('Recover and reject shares must total at most 100%.');
  }
  const recovered=Math.floor(batch*recover/MAX_QUARTERS);
  const rejected=Math.floor(batch*reject/MAX_QUARTERS);
  const held=batch-recovered-rejected;
  const heldQuarter=MAX_QUARTERS-recover-reject;
  const plannedHeld=Math.floor(batch*heldQuarter/MAX_QUARTERS);
  const carry=held-plannedHeld;
  return {
    input:batch,recover:recovered,reject:rejected,held,plannedHeld,carry,
    recoverQuarter:recover,rejectQuarter:reject,heldQuarter,
    conserved:recovered+rejected+held===batch
  };
}

export function validateStreams(streams) {
  const ids=Object.keys(CATEGORIES);
  if (!Array.isArray(streams)||streams.length!==ids.length) {
    throw new Error('Expected four abstract token streams.');
  }
  for (let i=0;i<ids.length;i++) {
    const s=streams[i];
    if (!s||s.id!==ids[i]) throw new Error('Invalid stream identity or order.');
    partition(s.batch,s.recover,s.reject);
  }
  return streams;
}

export function validateCatalogue(data) {
  if (!data||!Array.isArray(data.scenarios)||data.scenarios.length!==3) {
    throw new Error('Invalid fictional tray catalogue.');
  }
  const ids=new Set();
  for (const s of data.scenarios) {
    if (!s||typeof s.id!=='string'||ids.has(s.id)||typeof s.name!=='string'||
        typeof s.description!=='string'||s.name.length>80||s.description.length>160) {
      throw new Error('Malformed fictional tray.');
    }
    ids.add(s.id);
    validateStreams(s.streams);
  }
  return data.scenarios;
}

export function analyze(streams) {
  validateStreams(streams);
  const rows=streams.map(s=>({id:s.id,...partition(s.batch,s.recover,s.reject)}));
  const totals=Object.fromEntries(TOTAL_KEYS.map(k=>[k,0]));
  for (const row of rows) for (const key of TOTAL_KEYS) totals[key]+=row[key];
  const conserved=rows.every(row=>row.conserved)&&
    totals.recover+totals.reject+totals.held===totals.input&&
    totals.plannedHeld+totals.carry===totals.held;
  return {rows,totals,conserved};
}

export function compare(current,reference) {
  const delta=Object.fromEntries(TOTAL_KEYS.map(k=>[
    k,current.totals[k]-reference.totals[k]
  ]));
  return {
    current:current.totals,reference:reference.totals,delta,
    sameInput:delta.input===0,
    conserved:delta.recover+delta.reject+delta.held===delta.input
  };
}

export function cloneStreams(streams) {
  validateStreams(streams);
  return streams.map(s=>({...s}));
}
