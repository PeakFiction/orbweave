'use strict';
/* Drives the real renderer (index.html and its scripts) in jsdom with a stub host.
   Optional: needs jsdom (npm i --no-save jsdom, or set ORB_JSDOM to a folder that has node_modules/jsdom). */
const assert = require('assert');
const path = require('path');
let jsdomPath;
try { jsdomPath = require.resolve('jsdom', { paths: [process.env.ORB_JSDOM || process.cwd(), __dirname] }); } catch (_) { console.log('ui test skipped: jsdom not installed'); process.exit(0); }
const { JSDOM, VirtualConsole } = require(jsdomPath);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];

async function load() {
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(String(e.detail && e.detail.stack || e.message)));
  const dom = await JSDOM.fromFile(path.join(__dirname, '..', 'renderer', 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    const ctx = new Proxy(function () {}, { get: (t, k) => k === 'measureText' ? () => ({ width: 10 }) : new Proxy(function () {}, { get: (a, b) => b === 'addColorStop' ? () => {} : undefined, apply: () => ctx }), set: () => true });
    w.HTMLCanvasElement.prototype.getContext = () => ctx;
    w.confirm = () => true;
    w.File.prototype.text = function () { return new Promise(r => { const fr = new w.FileReader(); fr.onload = () => r(fr.result); fr.readAsText(this); }); };
    w.orbHost = { status: async () => ({ tutorialDone: true, last: null, pendingOpen: null, recent: [] }), meta: async () => ({}), save: async () => ({ ok: true, rev: 1 }), on() {}, pathForFile: () => '', tutorialDone: async () => {}, closeNow: async () => {}, saveExport: async () => ({ ok: true }) };
    w.addEventListener('error', e => errors.push('window error: ' + e.message));
    w.addEventListener('unhandledrejection', e => errors.push('unhandledrejection: ' + (e.reason && e.reason.stack || e.reason)));
  } });
  await new Promise(r => dom.window.addEventListener('load', r));
  await sleep(300);
  return dom;
}

(async () => {
  const dom = await load(), w = dom.window, ev = s => w.eval(s);
  const fire = (sel, type = 'change', set) => { const n = ev(`$('${sel}')`); assert(n, 'missing ' + sel); if (set) set(n); n.dispatchEvent(new w.Event(type, { bubbles: true })); };
  const click = sel => { const n = ev(`$('${sel}')`); assert(n, 'missing ' + sel); n.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };

  const model = { app: 'orbweave', v: 1,
    types: [{ id: 'abb', name: 'Architecture Building Block', color: '#6ea8ff', shape: 'circle' }, { id: 'sg', name: 'System Group', color: '#b79cff', shape: 'square' }, { id: 'ag', name: 'Application Group', color: '#5eeb9b', shape: 'hexagon' }, { id: 'ap', name: 'Application', color: '#ffd166', shape: 'diamond' }, { id: 'tr', name: 'Trigger', color: '#ff7eb6', shape: 'triangle' }],
    relations: [{ id: 'related', name: 'is related to', inverse: 'is related to', sym: true }, { id: 'part', name: 'is part of', inverse: 'has part' }, { id: 'sends', name: 'sends data to', inverse: 'receives data from', flow: true }, { id: 'fires', name: 'fires', inverse: 'is fired by' }],
    entries: [{ id: 'e1', type: 'abb', name: 'Trading', links: [] }, { id: 'e2', type: 'sg', name: 'Core Systems', links: [] },
      { id: 'e3', type: 'ag', name: 'IDX-Trade', links: [{ id: 'l1', to: 'e2', rel: 'part' }], status: 'Active' },
      { id: 'e4', type: 'ap', name: 'Matching Engine', links: [{ id: 'l2', to: 'e3', rel: 'part' }, { id: 'l3', to: 'e5', rel: 'sends' }] },
      { id: 'e5', type: 'ap', name: 'Clearing', links: [{ id: 'l4', to: 'e6', rel: 'fires' }], reviewed: '2020-01-01' },
      { id: 'e6', type: 'tr', name: 'EOD Batch', links: [{ id: 'l5', to: 'e1', rel: 'sends' }] }] };
  ev('window.__m=' + JSON.stringify(model));
  ev('loadData(window.__m);derive();seedPositions();renderHud();');
  assert.strictEqual(ev('eaCfg.on'), false, 'EA is off until switched on, plain maps are untouched');
  assert(!ev("$('#counts').textContent").includes('ArchiMate'));
  assert.strictEqual(ev("$('#seg [data-v=layers]').hidden"), true);

  // switch on from Settings and map
  ev("openSettings('ea')");
  fire('[data-eaon]', 'change', n => { n.checked = true; });
  assert.strictEqual(ev("JSON.stringify(types.map(t=>t.ea&&t.ea.el))"), JSON.stringify(['Capability', 'Grouping', 'ApplicationComponent', 'ApplicationComponent', 'ApplicationProcess']));
  const setRel = (id, v) => fire(`[data-earel="${id}"]`, 'change', n => { n.value = v; });
  setRel('part', 'Aggregation'); fire('[data-earev="part"]', 'change', n => { n.checked = true; }); setRel('sends', 'Flow'); setRel('fires', 'Triggering');
  ev('closeModal()');
  assert(ev("$('#counts').textContent").includes('1 not allowed'), 'trigger sends-to capability is flagged');
  assert.strictEqual(ev("$('#seg [data-v=layers]').hidden"), false);

  // views render
  ev("setView('layers')"); assert(ev("$('#layers').innerHTML").includes('eacard'));
  ev("ix.tab='check';setView('index')"); assert(ev("$('#ix-body').innerHTML").includes('Change all to'));
  ev("ix.tab='matrix';renderIndex()"); assert(ev("$('#ix-body').innerHTML").includes('eamx'));
  for (const f of ['noowner', 'nolife', 'stale', 'unreviewed', 'unmapped', 'invalid']) ev(`ix.tab='entries';ix.filter='${f}';renderIndex()`);
  ev("ix.filter='all';ix.tab='entries';setView('map')");

  // diagram map: computed boxes and cards, free positions untouched
  assert.strictEqual(ev('eaDiagramOn()'), true, 'diagram is the default map in architecture mode');
  assert(ev('$("#eadg").hidden') === false, 'toggle bar is visible on the map');
  ev('eaDiagramSync()');
  assert.strictEqual(ev('EA_L.lay.size'), 6);
  assert.strictEqual(ev("EA_L.lay.get('e2').box"), true, 'a group with parts is a box');
  assert.strictEqual(ev("EA_L.lay.get('e3').box"), true);
  assert.strictEqual(ev("EA_L.lay.get('e4').box"), false, 'an application is a card');
  assert.strictEqual(ev("EA_L.par.get('e4')"), 'e3');
  assert.strictEqual(ev("EA_L.par.get('e3')"), 'e2');
  const inside = ev("(()=>{const a=EA_L.lay.get('e4'),b=EA_L.lay.get('e3'),c=EA_L.lay.get('e2');return a.tx>=b.tx&&a.ty>=b.ty&&a.tx+a.w<=b.tx+b.w&&a.ty+a.h<=b.ty+b.h&&b.tx>=c.tx&&b.ty+b.h<=c.ty+c.h})()");
  assert(inside, 'cards sit inside their boxes, boxes inside their parents');
  assert.strictEqual(ev("byId.get('e4').x"), ev("EA_L.lay.get('e4').x"));
  const saved = ev("JSON.stringify(serialize().entries.map(e=>[e.x,e.y]))"), live = ev("JSON.stringify(entries.map(e=>[Math.round(e.x),Math.round(e.y)]))");
  assert.notStrictEqual(saved, live, 'the file keeps the free layout, not the computed one');
  ev("cam.x=EA_L.lay.get('e4').x;cam.y=EA_L.lay.get('e4').y;cam.k=1;");
  assert.strictEqual(ev("(()=>{const e=eaNodeAt(W/2,H/2);return e&&e.id})()"), 'e4', 'hit-test finds the card');
  const hd = ev("(()=>{const l=EA_L.lay.get('e3');return [SX(l.tx+20),SY(l.ty+8)]})()");
  assert.strictEqual(ev(`(()=>{const e=eaNodeAt(${hd[0]},${hd[1]});return e&&e.id})()`), 'e3', 'hit-test finds a box by its header');
  assert.strictEqual(ev("(()=>{const l=EA_L.lay.get('e3');const e=eaNodeAt(SX(l.x),SY(l.ty+l.h-6));return e===null})()"), true, 'the empty inside of a box is not a hit, so it can be panned');
  assert.strictEqual(ev("eaIsContain(derived.edges.find(x=>x.id==='l2'),EA_L.par)"), true, 'is-part-of lines are the boxes, not drawn');
  assert.strictEqual(ev("eaIsContain(derived.edges.find(x=>x.id==='l3'),EA_L.par)"), false);
  ev("focusId='e4';hoverId=null;need=true;draw(1)");   // draws with a selection, must not throw
  ev("focusId=null;EA_L.all=true;draw(2);EA_L.all=false;draw(3)");
  click('[data-eadg="free"]');
  assert.strictEqual(ev('eaDiagramOn()'), false);
  assert.strictEqual(ev("JSON.stringify(entries.map(e=>[Math.round(e.x),Math.round(e.y)]))"), saved, 'Free restores the saved positions exactly');
  click('[data-eadg="diagram"]');
  assert.strictEqual(ev('eaDiagramOn()'), true);
  assert.strictEqual(ev("JSON.stringify(serialize().entries.map(e=>[e.x,e.y]))"), saved, 'toggling back and forth never changes what is saved');
  assert.strictEqual(ev('serialize().ea.diagram'), true);

  // panel: badges, architecture section, owner edit
  ev("focus('e4')"); assert(ev("$('#pbody').innerHTML").includes('ArchiMate'));
  ev("editing=true;renderPanel()"); fire('#f-owner', 'input', n => { n.value = 'Trading Ops'; });
  assert.strictEqual(ev("byId.get('e4').owner"), 'Trading Ops');
  ev("editing=false;renderPanel()");

  // fix an illegal link from its panel
  const bad = ev("EA.audit({types,relations,entries,ea:eaCfg}).invalid[0].link.id");
  ev(`focusLinkId='${bad}';renderPanel()`); assert(ev("$('#pbody').innerHTML").includes('eabox bad'));
  click('[data-ea-fix]');
  assert.strictEqual(ev("EA.audit({types,relations,entries,ea:eaCfg}).invalid.length"), 0);
  ev('focusLinkId=null;unfocus()');

  // strict blocks, warn allows
  ev('eaCfg.strict=true'); assert.strictEqual(ev("addLink('e1','e6','sends')"), false); ev('eaCfg.strict=false'); assert.strictEqual(ev("addLink('e1','e6','sends')"), true);

  // export / import through the dialogs
  ev('window.__b=[];downloadBlob=async(b,n)=>{window.__b.push([n,b]);}');
  const p = ev('eaExportFlow()'); await sleep(200); ev("$('#dlg [data-b=ok]').click()"); await p; await sleep(50);
  const [name, blob] = ev('window.__b')[0]; assert(/\.xml$/.test(name));
  const xml = await new Promise(r => { const fr = new w.FileReader(); fr.onload = () => r(fr.result); fr.readAsText(blob); });
  w.HTMLInputElement.prototype.click = function () { if (this.type === 'file') { Object.defineProperty(this, 'files', { value: [new w.File([xml], 'm.xml')] }); this.onchange(); } };
  const n0 = ev('entries.length'); ev('eaImportFlow()'); await sleep(300); ev("$('#dlg [data-b=ok]').click()"); await sleep(300);
  assert.strictEqual(ev('entries.length'), n0, 'importing our own export changes nothing');

  // quick add inside a group
  ev("focus('e3')"); assert(ev("$('#pbody [data-eanew]')")); const q = ev("eaQuickAdd('ap','e3')"); await sleep(100);
  ev("$('#d-t').value='Brand New App'"); ev("$('#dlg [data-b=ok]').click()"); await q; await sleep(100);
  assert.strictEqual(ev("entries.find(e=>e.name==='Brand New App').links.length"), 1);

  // the dropdown lists every entry (it used to stop after 60)
  ev("for(let i=0;i<150;i++)entries.push(mk({id:'zz'+i,type:'ap',name:'Zed '+String(i).padStart(3,'0'),links:[]}));byId=new Map(entries.map(e=>[e.id,e]));derive();");
  ev("(()=>{const i=document.createElement('input');i.id='tc';i.dataset.combo='entries';document.body.appendChild(i);i.dispatchEvent(new FocusEvent('focusin',{bubbles:true}));})()");
  assert(ev("document.querySelectorAll('#combo-pop .ci').length") >= 150, 'every entry is in the list');
  assert(ev("document.querySelector('#combo-pop .ci:last-child .ct').textContent.startsWith('Zed')"), 'the list reaches the end of the alphabet');
  ev("document.getElementById('tc').remove();document.getElementById('combo-pop').hidden=true");

  // connections: newest at the bottom, list view, filter, back
  ev("focus('e4')");
  ev("addLink('e4','zz5','sends')"); const l1 = ev('lastAddedLid');
  ev("addLink('zz9','e4','sends')"); const l2 = ev('lastAddedLid');
  assert.strictEqual(ev("connEdges(byId.get('e4')).map(x=>x.id).slice(-2).join()"), l1 + ',' + l2, 'new connections go last, outgoing or incoming');
  ev("renderPanel()"); assert(ev("$('#pbody').innerHTML").includes('data-cv="open"'));
  click('[data-cv="open"]');
  assert(ev("$('#panel').classList.contains('wide')") && ev("$$('#cv-rows .crow').length") === ev("connEdges(byId.get('e4')).length"));
  assert.strictEqual(ev("$$('#cv-rows .crow')[$$('#cv-rows .crow').length-1].dataset.rowlid"), l2, 'the list ends with the newest connection');
  fire('#cv-q', 'input', n => { n.value = 'zed 005'; }); assert.strictEqual(ev("$$('#cv-rows .crow').length"), 1, 'filter narrows the list');
  fire('#cv-q', 'input', n => { n.value = ''; });
  click('[data-cv="sort"][data-k="name"]'); assert(ev("$('#cv-q')"));
  ev("connSort='added'");
  ev("lastRelSel='sends|f'");   // add from the list: lands at the bottom
  ev("makeConn(byId.get('e4'),'zz7')"); assert.strictEqual(ev("$$('#cv-rows .crow')[$$('#cv-rows .crow').length-1].dataset.rowlid"), ev('lastAddedLid'));
  click('[data-cv="back"]'); assert(!ev("$('#panel').classList.contains('wide')"));

  // lines between boxes are clickable and open the list behind them
  ev("entries.push(mk({id:'g2',type:'sg',name:'Other Systems',links:[]}),mk({id:'a2',type:'ag',name:'Other Group',links:[{id:'lp1',to:'g2',rel:'part'}]}),mk({id:'p2',type:'ap',name:'Other App',links:[{id:'lp2',to:'a2',rel:'part'},{id:'lx',to:'e4',rel:'sends'}]}));byId=new Map(entries.map(e=>[e.id,e]));derive();");
  ev("focusId=null;hoverId=null;overlay=null;draw(5)");
  const sh = ev("(()=>{const h=EA_L.hits.find(h=>h.x.summary);return h&&[(h.pts[0]+h.pts[h.pts.length-2])/2,(h.pts[1]+h.pts[h.pts.length-1])/2]})()");
  assert(sh, 'a line between two boxes can be hit');
  assert.strictEqual(ev(`(()=>{const x=eaEdgeAt(${sh[0]},${sh[1]});return !!(x&&x.summary)})()`), true);
  ev("eaOpenPair({a:'e2',b:'g2',summary:true})");
  assert(ev("$('#panel').classList.contains('wide')") && ev("$('#pbody').innerHTML").includes('prow'));
  assert.strictEqual(ev("pairView.ids.length"), 1);
  ev("draw(6)");
  click('[data-cv="link"]'); assert.strictEqual(ev("focusLinkId"), 'lx');
  ev("draw(7);unfocus()");
  ev("entries=entries.filter(e=>!/^(zz|g2|a2|p2)/.test(e.id));const ids=new Set(entries.map(e=>e.id));for(const o of entries)o.links=o.links.filter(l=>ids.has(l.to));byId=new Map(entries.map(e=>[e.id,e]));derive();");

  // clicking a drawn line (after selecting a card) opens that connection
  ev("focus('e4');draw(8)");
  const eh = ev("(()=>{const h=EA_L.hits.find(h=>!h.x.summary);return h&&{id:h.x.id,x:h.pts[14],y:h.pts[15]}})()");
  assert(eh, 'lines of the selected card are hit-testable');
  ev(`(()=>{cv.setPointerCapture=()=>{};const m=(t,x,y)=>cv.dispatchEvent(new MouseEvent(t,{clientX:x,clientY:y,bubbles:true}));m('pointerdown',${eh.x},${eh.y});m('pointerup',${eh.x},${eh.y});})()`);
  assert.strictEqual(ev('focusLinkId'), eh.id, 'a click on the line opens the connection');
  ev('unfocus()');

  // survives save and load, CSV carries the EA columns
  const ser = JSON.parse(JSON.stringify(ev('serialize()'))); ev('window.__s=' + JSON.stringify(ser)); ev('loadData(window.__s);derive();');
  assert(ev('eaCfg.on') && ev("relById.get('part').ea.rev") && ev("types[0].ea.el") === 'Capability');
  assert.strictEqual(ev("EA_ENTRY_COLS.join('|')"), 'Domain|ArchiMate type|Layer|Owner|TOGAF state|ADM phase');

  await sleep(400);
  assert.strictEqual(errors.length, 0, errors.join('\n'));
  console.log('ui tests ok');
  w.close(); process.exit(0);
})().catch(e => { console.error('FAIL', e, errors); process.exit(1); });
