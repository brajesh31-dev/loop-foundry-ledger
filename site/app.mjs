import {
  CATEGORIES,OUTCOMES,MAX_BATCH,TOTAL_KEYS,parseBatch,allowedShares,
  validateCatalogue,analyze,compare,cloneStreams
} from './model.mjs?v=4cd8852ba9b5';

const $=id=>document.getElementById(id);
const NS='http://www.w3.org/2000/svg';
const LABELS={
  input:'Input',recover:'Recover',reject:'Reject',held:'Held',
  plannedHeld:'Planned held floor',carry:'Rounding carry'
};
let scenarios=[],report;

function node(tag,text,className) {
  const el=document.createElement(tag);
  if (text!==undefined) el.textContent=text;
  if (className) el.className=className;
  return el;
}

function svg(tag,attrs,text) {
  const el=document.createElementNS(NS,tag);
  for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,String(v));
  if (text!==undefined) el.textContent=text;
  return el;
}

function option(parent,value,text) {
  const o=node('option',text);
  o.value=String(value);
  parent.append(o);
}

function choice(id,title,quarter) {
  const label=node('label',title);
  const select=node('select');
  select.id=id;
  for (let q=0;q<=4;q++) option(select,q,(q*25)+'%');
  select.value=String(quarter);
  label.append(select);
  return label;
}

function scenario(id) {
  return scenarios.find(s=>s.id===id);
}

function currentScenario() {
  return scenario($('scenario').value);
}

function limits(id) {
  const rec=$('recover-'+id),rej=$('reject-'+id);
  const allowedRec=allowedShares(Number(rej.value));
  const allowedRej=allowedShares(Number(rec.value));
  for (const o of rec.options) o.disabled=!allowedRec.includes(Number(o.value));
  for (const o of rej.options) o.disabled=!allowedRej.includes(Number(o.value));
}

function changed() {
  $('error').hidden=true;
  $('pending').textContent=$('result').hidden?'Inputs changed. Apply to calculate.':
    'Inputs changed. Showing last applied result until Apply.';
  $('pending').hidden=false;
}

function controls(streams) {
  $('streams').replaceChildren();
  for (const s of streams) {
    const row=node('div',undefined,'stream');
    const name=node('strong',CATEGORIES[s.id],'stream-name');
    name.append(node('small','Abstract counters'));
    const batchLabel=node('label',CATEGORIES[s.id]+' batch (0–'+MAX_BATCH+')');
    const input=node('input');
    input.id='batch-'+s.id;
    input.type='text';
    input.inputMode='numeric';
    input.maxLength=3;
    input.value=String(s.batch);
    input.addEventListener('input',changed);
    batchLabel.append(input);
    row.append(name,batchLabel,
      choice('recover-'+s.id,CATEGORIES[s.id]+' recover share',s.recover),
      choice('reject-'+s.id,CATEGORIES[s.id]+' reject share',s.reject));
    $('streams').append(row);
    for (const key of ['recover','reject']) {
      $(key+'-'+s.id).addEventListener('change',()=>{limits(s.id);changed();});
    }
    limits(s.id);
  }
}

function editedStreams() {
  return Object.keys(CATEGORIES).map(id=>{
    try {
      return {
        id,batch:parseBatch($('batch-'+id).value),
        recover:Number($('recover-'+id).value),reject:Number($('reject-'+id).value)
      };
    } catch(error) {
      throw new Error(CATEGORIES[id]+': '+error.message);
    }
  });
}

function renderTotals() {
  for (const k of ['input','recover','reject','held','carry']) {
    $('total-'+k).textContent=report.totals[k];
  }
  const t=report.totals;
  $('conservation').textContent=t.input+' = '+t.recover+' + '+t.reject+' + '+t.held+
    (report.conserved?' · Conserved':' · Not conserved');
  $('empty').hidden=t.input!==0;
}

function renderFlow() {
  const board=$('flow');
  board.replaceChildren();
  board.setAttribute('viewBox','0 0 510 235');
  board.setAttribute('aria-label',report.totals.input+' input tokens, '+report.totals.recover+
    ' recover, '+report.totals.reject+' reject, '+report.totals.held+' held. Text ledger follows.');
  const x=100,scale=3;
  for (const t of [0,30,60,90,120]) {
    const px=x+t*scale;
    board.append(svg('line',{x1:px,y1:28,x2:px,y2:212,class:'flow-guide'}));
    board.append(svg('text',{x:px,y:18,class:'flow-axis','text-anchor':'middle'},String(t)));
  }
  report.rows.forEach((r,i)=>{
    const y=37+i*46;
    board.append(svg('text',{x:10,y:y+17,class:'flow-name'},CATEGORIES[r.id]));
    board.append(svg('rect',{x,y,width:MAX_BATCH*scale,height:25,class:'flow-bg'}));
    let pos=x;
    for (const k of OUTCOMES) {
      const width=r[k]*scale;
      board.append(svg('rect',{
        x:pos,y,width,height:25,class:'flow-segment '+k,
        'data-segment':r.id+'|'+k,'data-units':r[k]
      }));
      pos+=width;
    }
    board.append(svg('text',{x:500,y:y+17,class:'flow-axis','text-anchor':'end'},String(r.input)));
  });
}

function renderLedger() {
  const holder=$('ledger');
  holder.replaceChildren();
  const keys=['input','recover','reject','plannedHeld','held','carry'];
  const table=node('table',undefined,'ledger-table');
  table.setAttribute('aria-label','Per-stream exact token partition ledger');
  table.setAttribute('role','table');
  const head=node('thead');
  const hr=node('tr',undefined,'ledger-header');
  hr.setAttribute('role','row');
  for (const title of ['Stream',...keys.map(k=>LABELS[k])]) {
    const th=node('th',title);
    th.scope='col';
    th.setAttribute('role','columnheader');
    hr.append(th);
  }
  head.append(hr);
  table.append(head);
  const body=node('tbody');
  for (const r of report.rows) {
    const row=node('tr',undefined,'ledger-row');
    row.dataset.row=r.id;
    row.setAttribute('role','row');
    const first=node('td',CATEGORIES[r.id]);
    first.setAttribute('role','cell');
    row.append(first);
    for (const k of keys) {
      const cell=node('td');
      cell.setAttribute('role','cell');
      cell.dataset.count=r.id+'|'+k;
      cell.append(node('span',LABELS[k],'cell-label'));
      cell.append(node('span',String(r[k]),'num'));
      if (k==='recover') cell.append(node('small',r.recoverQuarter*25+'% declared'));
      if (k==='reject') cell.append(node('small',r.rejectQuarter*25+'% declared'));
      if (k==='plannedHeld') cell.append(node('small',r.heldQuarter*25+'% remainder share'));
      if (k==='held') cell.append(node('small','Includes '+r.carry+' carry'));
      row.append(cell);
    }
    body.append(row);
  }
  table.append(body);
  holder.append(table);
}

function signed(n) {
  return n>0?'+'+n:String(n);
}

function renderComparison() {
  if (!report||$('result').hidden) return;
  const reference=analyze(scenario($('reference').value).streams);
  const c=compare(report,reference);
  const table=node('table',undefined,'compare-table');
  table.setAttribute('aria-label','Current and reference token counts');
  table.setAttribute('role','table');
  const head=node('thead');
  const header=node('tr',undefined,'compare-grid');
  header.setAttribute('role','row');
  for (const title of ['Count','Current','Reference','Difference']) {
    const th=node('th',title,'compare-head');
    th.scope='col';
    th.setAttribute('role','columnheader');
    header.append(th);
  }
  head.append(header);
  table.append(head);
  const body=node('tbody');
  for (const k of TOTAL_KEYS) {
    const row=node('tr',undefined,'compare-grid');
    row.setAttribute('role','row');
    const title=node('th',LABELS[k]);
    title.scope='row';
    title.setAttribute('role','rowheader');
    const cur=node('td',String(c.current[k]));
    cur.id='compare-current-'+k;
    const ref=node('td',String(c.reference[k]));
    ref.id='compare-reference-'+k;
    const diff=node('td',signed(c.delta[k]),'compare-delta');
    diff.id='compare-delta-'+k;
    for (const cell of [cur,ref,diff]) cell.setAttribute('role','cell');
    row.append(title,cur,ref,diff);
    body.append(row);
  }
  table.append(body);
  $('compare-table').replaceChildren(table);
  $('compare-note').textContent=(c.sameInput?'Same total input.':
    'Different total input; differences are absolute counts, not comparable rates.')+
    (c.conserved?' Bin differences sum to input difference.':'');
}

function render() {
  $('result').hidden=false;
  renderTotals();
  renderFlow();
  renderLedger();
  renderComparison();
}

function apply() {
  $('pending').hidden=true;
  $('error').hidden=true;
  try {
    report=analyze(editedStreams());
    render();
  } catch(error) {
    report=null;
    $('result').hidden=true;
    $('flow').replaceChildren();
    $('ledger').replaceChildren();
    $('compare-table').replaceChildren();
    $('error').textContent=error.message;
    $('error').hidden=false;
  }
}

function reset() {
  const s=currentScenario();
  $('scenario-description').textContent=s.description;
  controls(cloneStreams(s.streams));
  apply();
}

async function load() {
  $('loading').hidden=false;
  $('load-error').hidden=true;
  $('lab').hidden=true;
  try {
    const response=await fetch('./catalogue.json?v=cfa6c6c0b579');
    if (!response.ok) throw new Error('Catalogue HTTP error.');
    scenarios=validateCatalogue(await response.json());
    for (const id of ['scenario','reference']) {
      $(id).replaceChildren();
      for (const s of scenarios) option($(id),s.id,s.name);
    }
    $('reference').value='balanced';
    reset();
    $('lab').hidden=false;
  } catch {
    $('load-error').hidden=false;
  } finally {
    $('loading').hidden=true;
  }
}

$('retry').addEventListener('click',load);
$('scenario').addEventListener('change',reset);
$('reference').addEventListener('change',renderComparison);
$('apply').addEventListener('click',apply);
$('reset').addEventListener('click',reset);
load();
