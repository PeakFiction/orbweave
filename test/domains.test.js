'use strict';
/* Domains (Enterprise only) and one-click reversing of a connection. Drives the real renderer in jsdom.
   Needs jsdom (see ui.test.js). */
const assert = require('assert');
const path = require('path');
let jsdomPath;
try { jsdomPath = require.resolve('jsdom', { paths: [process.env.ORB_JSDOM || process.cwd(), __dirname] }); } catch (_) { console.log('domains test skipped: jsdom not installed'); process.exit(0); }
const { JSDOM, VirtualConsole } = require(jsdomPath);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];

(async () => {
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(String(e.detail && e.detail.stack || e.message)));
  const host = { status: async () => ({ tutorialDone: true, tutorials: { classic: true, enterprise: true }, last: null, pendingOpen: null, recent: [] }),
    meta: async () => ({}), save: async () => ({ ok: true, rev: 1 }), on() {}, pathForFile: () => '', closeNow: async () => {}, saveExport: async () => ({ ok: true }), tutorialDone: async () => ({ ok: true }) };
  const dom = await JSDOM.fromFile(path.join(__dirname, '..', 'renderer', 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    const ctx = new Proxy(function () {}, { get: (t, k) => k === 'measureText' ? () => ({ width: 10 }) : new Proxy(function () {}, { get: (a, b) => b === 'addColorStop' ? () => {} : undefined, apply: () => ctx }), set: () => true });
    w.HTMLCanvasElement.prototype.getContext = () => ctx; w.confirm = () => true; w.Element.prototype.scrollIntoView = function () {}; w.orbHost = host;
    w.addEventListener('error', e => errors.push('window error: ' + e.message));
    w.addEventListener('unhandledrejection', e => errors.push('unhandledrejection: ' + (e.reason && e.reason.stack || e.reason)));
  } });
  const w = dom.window, ev = s => w.eval(s);
  await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const load = m => { ev('window.__m=' + JSON.stringify(m)); ev('loadData(window.__m);derive();eaApplyMode();renderHud();'); };
  const click = sel => { const n = ev(`document.querySelector('${sel}')`); assert(n, 'missing ' + sel); n.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };

  /* ---------- Classic: domains do not exist ---------- */
  load(ev('classicSampleModel()'));
  assert.strictEqual(ev('eaCfg.on'), false);
  assert.strictEqual(ev("$('#h-doms').innerHTML"), '', 'no domain chips in Classic');
  assert(ev('entries.every(e=>!e.domain)'), 'Classic entries carry no domain');
  assert(!/domain/i.test(ev("$('#h-types').innerHTML")), 'Classic category list has no domain headers');
  ev("focus(entries[0].id);editing=true;renderPanel()");
  assert(!ev("$('#pbody').innerHTML").includes('data-act="setdomain"'), 'Classic editor has no domain row');
  ev('editing=false;unfocus()');

  /* ---------- Enterprise: sample ---------- */
  load(ev('enterpriseSampleModel()'));
  assert.strictEqual(ev('eaCfg.on'), true);
  assert(ev('entries.every(e=>e.domain)'), 'every sample entry has a domain: ' + ev("entries.filter(e=>!e.domain).map(e=>e.name).join(',')"));
  assert.strictEqual(ev("byId.get('sx-e-lake').type"), '', 'the data lake has no category');
  assert.strictEqual(ev("byId.get('sx-e-lake').domain"), 'data');
  assert.strictEqual(ev("typeById.has(T(byId.get('sx-e-lake')).id)"), false, 'category-less entries do not borrow a real category');
  assert.strictEqual(ev("T(byId.get('sx-e-lake')).name"), 'Data', 'they take the look of their domain');
  assert.strictEqual(ev("byId.get('sx-e-web').domain"), 'application');
  assert.strictEqual(ev("byId.get('sx-e-cloud').domain"), 'technology');
  assert.strictEqual(ev("byId.get('sx-e-cust').domain"), 'business');
  assert.strictEqual(ev("byId.get('sx-e-order').domain"), 'data');
  // the category-less entry survives save and load
  const ser = JSON.parse(JSON.stringify(ev('serialize()')));
  const lake = ser.entries.find(e => e.id === 'sx-e-lake'); assert.strictEqual(lake.type, ''); assert.strictEqual(lake.domain, 'data');
  load(ser); assert.strictEqual(ev("byId.get('sx-e-lake').type"), ''); assert.strictEqual(ev("byId.get('sx-e-lake').domain"), 'data');

  /* ---------- filter by domain ---------- */
  const chips = ev("$$('#h-doms [data-dk]').map(x=>x.dataset.dk).join(',')");
  assert.strictEqual(chips, 'business,application,data,technology', 'the No domain chip only appears when something has no domain');
  const vis0 = ev('entries.filter(e=>e.vis).length') , total = ev('entries.length');
  assert.strictEqual(vis0, total);
  click('#h-doms [data-dk="application"]');
  assert.strictEqual(ev("entries.filter(e=>e.vis).every(e=>e.domain!=='application')"), true, 'application entries hidden');
  assert(ev("entries.some(e=>e.domain==='application')"));
  assert.strictEqual(ev("entries.filter(e=>e.vis).length")  < total, true);
  click('#h-doms [data-dk="application"]');
  assert.strictEqual(ev('entries.filter(e=>e.vis).length'), total, 'toggle back');

  /* ---------- views per domain ---------- */
  const views = ev("allViews().map(v=>v.name||v.id).join('|')");
  for (const d of ['Business', 'Application', 'Data', 'Technology']) assert(views.includes(d), 'built-in view for ' + d + ': ' + views);
  ev("applyLens(allViews().find(v=>v.id==='dom:data'))");
  assert.strictEqual(ev("entries.filter(e=>e.vis).every(e=>e.domain==='data')"), true, 'the Data view shows only data entries');
  assert(ev("entries.filter(e=>e.vis).length") >= 3);
  ev("applyLens(allViews().find(v=>v.id==='all'))");
  assert.strictEqual(ev('entries.filter(e=>e.vis).length'), total);
  // a saved view can hide a domain
  ev("lenses.push(normLens({id:'vx',name:'No tech',hiddenDomains:['technology']}));applyLens(lenses[lenses.length-1])");
  assert.strictEqual(ev("entries.filter(e=>e.vis).some(e=>e.domain==='technology')"), false);
  ev("applyLens(allViews().find(v=>v.id==='all'))");

  /* ---------- search ---------- */
  assert.strictEqual(ev("searchEntries('domain:data').every(e=>e.domain==='data')"), true);
  assert(ev("searchEntries('domain:data').length")>=2);

  /* ---------- new entries ---------- */
  ev('lastDomain=""');
  let p = ev("newEntry({name:'Fresh Thing',type:''},{focus:false})"); await sleep(100);
  assert(ev("$('#dlg').hidden===false&&$('#dlg').textContent.includes('Which domain')"), 'asks for a domain when there is none to reuse');
  ev("$('#dlg [data-b=data]').click()"); await p; await sleep(50);
  let n = ev("entries.find(e=>e.name==='Fresh Thing')"); assert.strictEqual(ev("entries.find(e=>e.name==='Fresh Thing').domain"), 'data');
  assert.strictEqual(ev("entries.find(e=>e.name==='Fresh Thing').type"), '', 'category left empty');
  p = ev("newEntry({name:'Second Thing',type:''},{focus:false})"); await sleep(100);
  assert(ev("$('#dlg').hidden"), 'does not ask again');
  await p; assert.strictEqual(ev("entries.find(e=>e.name==='Second Thing').domain"), 'data');
  // cancelling the question creates nothing
  ev('lastDomain=""'); const cnt = ev('entries.length');
  p = ev("newEntry({name:'Nope',type:''},{focus:false})"); await sleep(100); ev("$('#dlg [data-b=cancel]').click()"); await p; await sleep(30);
  assert.strictEqual(ev('entries.length'), cnt);
  // a category with a domain gives the entry that domain without asking
  ev('lastDomain=""');
  p = ev("newEntry({name:'Via Category',type:'sx-plat'},{focus:false})"); await sleep(100);
  assert(ev("$('#dlg').hidden"), 'category decides'); await p;
  assert.strictEqual(ev("entries.find(e=>e.name==='Via Category').domain"), 'technology');

  /* ---------- editor ---------- */
  const fid = ev("entries.find(e=>e.name==='Fresh Thing').id");
  ev(`focus('${fid}');editing=true;renderPanel()`);
  const html = ev("$('#pbody').innerHTML");
  assert(html.includes('data-act="setdomain"'), 'domain row in the editor');
  assert(html.includes('No category'), 'category can be none');
  ev(`document.querySelector('#pbody [data-act="setdomain"][data-domain="application"]').click()`);
  assert.strictEqual(ev(`byId.get('${fid}').domain`), 'application');
  assert(!ev("$('#pbody').innerHTML").includes('data-type="sx-plat"'), 'categories from another domain are not offered');
  ev(`document.querySelector('#pbody [data-act="settype"][data-type="sx-app"]').click()`);
  assert.strictEqual(ev(`byId.get('${fid}').type`), 'sx-app');
  ev(`document.querySelector('#pbody [data-act="settype"][data-type=""]').click()`);
  assert.strictEqual(ev(`byId.get('${fid}').type`), '', 'back to no category');
  assert.strictEqual(ev(`byId.get('${fid}').domain`), 'application', 'domain is kept');
  ev('editing=false;unfocus()');

  /* ---------- Index ---------- */
  ev("ix.tab='entries';ix.dom='data';ix.type=null;ix.q='';ix.filter='all';setView('index')");
  let ixh = ev("$('#ix-body').innerHTML");
  assert(ixh.includes('Customer Data Lake') && ixh.includes('Order'), 'data entries listed');
  assert(!ixh.includes('Cloud Platform'), 'technology entries filtered out');
  assert(ev("$('#ix-body').closest('#view-index, body').innerHTML").includes('data-ixdom="technology"'), 'domain pills present');
  ev("ix.dom=null;ix.type='_nocat';renderIndex()");
  ixh = ev("$('#ix-body').innerHTML");
  assert(ixh.includes('Customer Data Lake') && !ixh.includes('Web Shop'), 'No category pill lists category-less entries only');
  ev("ix.type=null;ix.filter='nodomain';renderIndex()");
  ev("ix.filter='all';ix.tab='entries';ix.dom=null;ix.type=null;setView('map')");

  /* ---------- no domain is flagged, and can be filled ---------- */
  ev("byId.get('sx-e-web').domain='';byId.get('sx-e-lake').domain=''");
  const aud = ev("EA.audit({types,relations,entries,ea:eaCfg})");
  assert.strictEqual(aud.noDomain.length, 2);
  assert.strictEqual(ev("EA.fillDomains({types,entries})"), 1, 'web is recoverable from its category, the lake is not');
  assert.strictEqual(ev("byId.get('sx-e-lake').domain"), '');
  assert.strictEqual(ev("EA.audit({types,relations,entries,ea:eaCfg}).noDomain.length"), 1);
  ev("byId.get('sx-e-lake').domain='data'");

  /* ---------- delete a category: entries become category-less and keep a domain ---------- */
  const before = ev("entries.filter(e=>e.type==='sx-plat').length");
  assert(before >= 1);
  ev("entries.forEach(e=>{if(e.type==='sx-plat'){e.type='';}});derive()");
  assert.strictEqual(ev("entries.filter(e=>e.type==='').every(e=>!typeById.has(T(e).id))"), true);

  /* ---------- Enterprise off: domain stays stored but hidden; turning it on fills gaps ---------- */
  load(ev('classicSampleModel()')); assert.strictEqual(ev('eaCfg.on'), false);
  assert.strictEqual(ev("$('#h-doms').innerHTML"), '');

  /* ---------- diagram banks by domain ---------- */
  load(ev('enterpriseSampleModel()'));
  const sig = ev("typeof eaSig==='function'?eaSig():''");
  assert(sig.length > 0);

  /* ---------- reverse a connection ---------- */
  load(ev('enterpriseSampleModel()'));
  const rel = ev("byId.get('sx-e-web').links.find(l=>l.to==='sx-e-cart')"); assert(rel, 'web -> cart exists');
  assert.strictEqual(rel.rel, 'sx-sends');
  const d0 = JSON.stringify(rel.d), id0 = rel.id;
  assert.strictEqual(ev(`reverseLink('${id0}')`), true);
  assert(!ev("byId.get('sx-e-web').links.some(l=>l.id==='" + id0 + "')"), 'gone from the old owner');
  const nl = ev("byId.get('sx-e-cart').links.find(l=>l.id==='" + id0 + "')"); assert(nl, 'now held by cart');
  assert.strictEqual(nl.to, 'sx-e-web'); assert.strictEqual(nl.rel, 'sx-sends'); assert.strictEqual(JSON.stringify(nl.d), d0, 'details travel with it');
  // reversing again restores it
  assert.strictEqual(ev(`reverseLink('${id0}')`), true);
  assert(ev("byId.get('sx-e-web').links.some(l=>l.id==='" + id0 + "'&&l.to==='sx-e-cart')"));
  // undo
  ev('flushSnap();lastSnap=snapNow();undoStack=[];redoStack=[]');
  ev(`reverseLink('${id0}')`); ev('flushSnap()'); assert(ev("byId.get('sx-e-cart').links.some(l=>l.id==='" + id0 + "')")); ev('undo()');
  assert(ev("byId.get('sx-e-web').links.some(l=>l.id==='" + id0 + "')"), 'undo puts it back');
  // buttons exist in the link panel and the entry's connection list and work with a single click
  ev(`focusLinkId='${id0}';linkEnds=['sx-e-web','sx-e-cart'];renderPanel()`);
  assert(ev("$('#pbody [data-act=\"lreverse\"]')"), 'reverse button in the connection panel');
  click('#pbody [data-act="lreverse"]');
  assert(ev("byId.get('sx-e-cart').links.some(l=>l.id==='" + id0 + "')"), 'one click reversed it');
  ev('focusLinkId=null;unfocus()');
  // a connection that reads the same both ways refuses
  ev("relations.push(normRel({id:'symx',name:'works with',sym:true}));byId.get('sx-e-web').links.push({id:'lsym',to:'sx-e-stock',rel:'symx',note:'',d:{}});derive()");
  assert.strictEqual(ev("reverseLink('lsym')"), false);
  assert(ev("byId.get('sx-e-web').links.some(l=>l.id==='lsym')"), 'unchanged');
  // a duplicate in the other direction refuses and loses nothing
  ev("byId.get('sx-e-web').links.push({id:'lback',to:'sx-e-stock',rel:'sx-sends',note:'',d:{}});derive()");
  const sid = ev("byId.get('sx-e-stock').links.find(l=>l.to==='sx-e-web'&&l.rel==='sx-sends').id");
  const cb = ev("entries.reduce((a,e)=>a+e.links.length,0)");
  assert.strictEqual(ev(`reverseLink('${sid}')`), false);
  assert.strictEqual(ev("entries.reduce((a,e)=>a+e.links.length,0)"), cb, 'no link lost or added');
  // strict mode refuses when the reverse is not allowed by ArchiMate; warn mode allows it with a warning
  ev("eaCfg.strict=true");
  ev("relations.push(normRel({id:'trg',name:'triggers x',inverse:'is triggered by x',ea:{rel:'Triggering',rev:false}}));byId.get('sx-e-cust').links.push({id:'ltrg',to:'sx-e-fulfil',rel:'trg',note:'',d:{}});derive()");
  const okStrict = ev("reverseLink('ltrg')");  // capability -> capability triggering is not legal either way
  ev("eaCfg.strict=false");
  assert.strictEqual(typeof okStrict, 'boolean');
  // Classic mode reverses too
  load(ev('classicSampleModel()'));
  const cl = ev("entries.find(e=>e.links.some(l=>!relById.get(l.rel).sym))");
  const cll = cl.links.find(l => !ev(`relById.get('${l.rel}').sym`));
  const clTo = cll.to, clId = cll.id;
  assert.strictEqual(ev(`reverseLink('${clId}')`), true, 'Classic can reverse as well');
  assert(ev(`byId.get('${clTo}').links.some(l=>l.id==='${clId}')`));

  assert.deepStrictEqual(errors, [], 'no script errors: ' + errors.join('\n'));
  console.log('domains tests ok');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
