'use strict';
/* Classic and Enterprise: the chooser on a new file, the two tutorials (first run per mode, practice model, restore),
   switching modes, and the documentation viewer. Drives the real renderer in jsdom with a stub host.
   Needs jsdom (see ui.test.js). */
const assert = require('assert');
const path = require('path');
const fs = require('fs');
let jsdomPath;
try { jsdomPath = require.resolve('jsdom', { paths: [process.env.ORB_JSDOM || process.cwd(), __dirname] }); } catch (_) { console.log('modes test skipped: jsdom not installed'); process.exit(0); }
const { JSDOM, VirtualConsole } = require(jsdomPath);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];

/* ---- the settings module (no Electron needed) ---- */
{
  const { normalizeSettings, markTutorialDone } = require('../src/settings');
  let s = normalizeSettings(null);
  assert.deepStrictEqual(s.tutorials, { classic: false, enterprise: false }, 'fresh install: nothing seen');
  s = normalizeSettings({ tutorialDone: true, recent: ['a'] });
  assert.deepStrictEqual(s.tutorials, { classic: true, enterprise: false }, 'the old single flag counts as the Classic tutorial');
  s = normalizeSettings({ tutorials: { enterprise: true } });
  assert.deepStrictEqual(s.tutorials, { classic: false, enterprise: true });
  markTutorialDone(s, 'classic'); assert.strictEqual(s.tutorials.classic, true); assert.strictEqual(s.tutorialDone, true);
  s = normalizeSettings({ tutorials: 'junk', recent: [1, 'x'], last: 5 });
  assert.deepStrictEqual(s.recent, ['x']); assert.strictEqual(s.last, null); assert.strictEqual(s.tutorials.classic, false);
}

/* ---- the documentation text (no browser needed) ---- */
{
  const { DOCS, DOCS_GROUPS } = require('../renderer/docs-content.js');
  const ids = DOCS.map(c => c.id), groups = new Set(DOCS_GROUPS.map(g => g[0]));
  assert.strictEqual(new Set(ids).size, ids.length, 'chapter ids are unique');
  for (const c of DOCS) {
    assert(groups.has(c.group), c.id + ' has a known group');
    assert(['classic', 'enterprise', 'both'].includes(c.mode), c.id + ' has a mode');
    assert(c.html.length > 200, c.id + ' has content');
    for (const m of c.html.matchAll(/data-doc="([^"]+)"/g)) assert(ids.includes(m[1]), c.id + ' links to missing chapter ' + m[1]);
  }
  assert(DOCS.length >= 20, 'a full set of chapters');
  assert(!/Blueprint/i.test(JSON.stringify(DOCS)), 'no leftover product name');
  const built = require('../tools/build-docs.js').build();
  assert.strictEqual(fs.readFileSync(path.join(__dirname, '..', 'docs', 'documentation.html'), 'utf8'), built, 'docs/documentation.html is out of date: run  node tools/build-docs.js');
}

async function load(host) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(String(e.detail && e.detail.stack || e.message)));
  const dom = await JSDOM.fromFile(path.join(__dirname, '..', 'renderer', 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    const ctx = new Proxy(function () {}, { get: (t, k) => k === 'measureText' ? () => ({ width: 10 }) : new Proxy(function () {}, { get: (a, b) => b === 'addColorStop' ? () => {} : undefined, apply: () => ctx }), set: () => true });
    w.HTMLCanvasElement.prototype.getContext = () => ctx;
    w.confirm = () => true;
    w.Element.prototype.scrollIntoView = function () {};   // jsdom has no layout
    w.orbHost = host;
    w.addEventListener('error', e => errors.push('window error: ' + e.message));
    w.addEventListener('unhandledrejection', e => errors.push('unhandledrejection: ' + (e.reason && e.reason.stack || e.reason)));
  } });
  await new Promise(r => dom.window.addEventListener('load', r));
  await sleep(300);
  return dom;
}

(async () => {
  /* a stub host that remembers what the app asked of it */
  const seen = { tutorials: { classic: false, enterprise: false }, done: [], newModels: [], files: new Map() };
  const host = {
    status: async () => ({ tutorialDone: seen.tutorials.classic, tutorials: Object.assign({}, seen.tutorials), last: null, pendingOpen: null, recent: [] }),
    meta: async () => ({}), save: async () => ({ ok: true, rev: 1 }), on() {}, pathForFile: () => '', closeNow: async () => {}, saveExport: async () => ({ ok: true }),
    tutorialDone: async mode => { seen.done.push(mode); seen.tutorials[mode] = true; return { ok: true, tutorials: Object.assign({}, seen.tutorials) }; },
    newFile: async model => { seen.newModels.push(model); const f = '/tmp/new' + seen.newModels.length + '.orbweave'; seen.files.set(f, model); return { file: f, rev: 1, encrypted: false, model, images: [] }; },
    open: async ({ path: p }) => ({ file: p, rev: 1, encrypted: false, model: seen.files.get(p), images: [] })
  };
  const dom = await load(host), w = dom.window, ev = s => w.eval(s);
  const key = (k, target) => (target || w.document).dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true }));
  const click = sel => { const n = ev(`document.querySelector('${sel}')`); assert(n, 'missing ' + sel); n.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };

  /* a fresh start: no tutorial pops up before any file is open */
  assert.strictEqual(ev('tourOn'), false, 'nothing opens on a bare start');

  /* ---- chooser on a new file ---- */
  assert.strictEqual(ev("emptyModel('classic').ea&&emptyModel('classic').ea.on||false"), false);
  assert.strictEqual(ev("emptyModel('classic').types.length"), 0, 'Classic starts with nothing, as Orbweave always did');
  assert.strictEqual(ev("emptyModel().types.length"), 0, 'the default is Classic');
  assert.strictEqual(ev("emptyModel('enterprise').ea.on"), true);
  assert.strictEqual(ev("emptyModel('enterprise').types.length"), 7);
  assert.strictEqual(ev("emptyModel('enterprise').types.every(t=>t.ea&&t.ea.el)"), true, 'every starting category is mapped');

  // cancel: nothing is created
  ev('window.__p=newFlow()'); await sleep(60);
  assert.strictEqual(ev("!$('#modepick').hidden"), true, 'the chooser opens');
  const html = ev("$('#modepick').innerHTML");
  assert(html.includes('Classic') && html.includes('Enterprise') && html.includes('pv-classic') && html.includes('pv-enterprise'), 'both options, each with a preview canvas');
  key('Escape', ev("$('#modepick')"));
  await ev('window.__p'); await sleep(30);
  assert.strictEqual(seen.newModels.length, 0, 'cancelling creates no file');
  assert.strictEqual(ev("$('#modepick').hidden"), true);

  // Classic by clicking
  ev('window.__p=newFlow()'); await sleep(60);
  click('#modepick [data-mode="classic"]');
  await ev('window.__p'); await sleep(80);
  assert.strictEqual(seen.newModels.length, 1);
  assert.strictEqual(seen.newModels[0].types.length, 0); assert(!(seen.newModels[0].ea && seen.newModels[0].ea.on));
  assert.strictEqual(ev('eaCfg.on'), false, 'the new Classic file is a plain map');
  assert.strictEqual(ev('eaDiagramOn()'), false);
  assert.strictEqual(ev("$('#seg [data-v=layers]').hidden"), true);
  assert.strictEqual(ev("$('#brand span').textContent"), 'your map');
  assert(ev("$('#welcome').innerHTML").includes('Classic tutorial'), 'the welcome card offers the Classic tutorial');

  // first time in Classic: its tutorial starts by itself (the status stub says it has not been seen)
  await sleep(900);
  assert.strictEqual(ev('tourOn'), true, 'Classic tutorial opens by itself on first use');
  assert.strictEqual(ev('tourMode'), 'classic');
  assert.strictEqual(ev('TOUR.length'), 7, 'short: seven steps');
  assert.strictEqual(ev('eaCfg.on'), false, 'the Classic practice map is plain');
  assert(ev("entries.some(e=>e.name==='Maya')"), 'on the study-group practice map');

  // walk every step: nothing throws, the card renders, expectations are functions
  for (let i = 0; i < ev('TOUR.length'); i++) {
    ev(`goTour(${i})`); await sleep(60);
    assert(ev("$('#tour-card').innerHTML").includes(ev(`TOUR[${i}].title.replace(/&/g,'&amp;')`)), 'step ' + i + ' renders');
  }
  // an expectation really turns true when the user does the thing
  ev('goTour(1)'); assert.strictEqual(!!ev('TOUR[1].expect()'), false); ev("focus('sx-e-maya')"); assert.strictEqual(!!ev('TOUR[1].expect()'), true);
  ev('goTour(3)'); const n0 = ev('entries.length');
  ev("newEntry({name:'Tutorial Thing',type:types[0].id},{edit:false})"); await sleep(60);
  assert(ev('entries.length') > n0 && ev('TOUR[3].expect()'), 'adding an entry satisfies the Add step');
  ev('goTour(5)'); assert.strictEqual(!!ev('TOUR[5].expect()'), false, 'nothing is lit before the user presses the button');
  assert(ev("!!$('.tracebar [data-act=trace-out]')"), 'the Where it leads button is there for the Follow step'); click('.tracebar [data-act=trace-out]'); await sleep(40);
  assert.strictEqual(!!ev('TOUR[5].expect()'), true, 'pressing it lights up the chain');
  ev('goTour(6)');
  await ev('endTutorial()'); await sleep(60);
  assert.strictEqual(ev('tourOn'), false); assert.strictEqual(ev('practice'), false);
  assert.deepStrictEqual(seen.done, ['classic'], 'only the Classic flag was set');
  assert.strictEqual(ev('entries.length'), 0, 'the user\'s own (empty) file is exactly as it was');
  assert.strictEqual(ev('eaCfg.on'), false);

  // reopening a Classic file does not start it again
  ev("window.__p=openFlow('/tmp/new1.orbweave')"); await ev('window.__p'); await sleep(900);
  assert.strictEqual(ev('tourOn'), false, 'seen once, never again by itself');

  // ---- Enterprise by keyboard ----
  ev('window.__p=newFlow()'); await sleep(60);
  key('2', ev("$('#modepick')"));
  await ev('window.__p'); await sleep(80);
  assert.strictEqual(seen.newModels.length, 2);
  assert.strictEqual(seen.newModels[1].ea.on, true); assert.strictEqual(seen.newModels[1].types.length, 7);
  assert.strictEqual(ev('eaCfg.on'), true); assert.strictEqual(ev('eaDiagramOn()'), true);
  assert.strictEqual(ev("$('#seg [data-v=layers]').hidden"), false);
  assert.strictEqual(ev("$('#brand span').textContent"), 'enterprise');
  assert(ev("$('#welcome').innerHTML").includes('Enterprise tutorial'));

  await sleep(900);
  assert.strictEqual(ev('tourOn'), true, 'Enterprise tutorial opens by itself on first use');
  assert.strictEqual(ev('tourMode'), 'enterprise'); assert.strictEqual(ev('TOUR.length'), 7);
  assert.strictEqual(ev('eaCfg.on'), true, 'the Enterprise practice model is ArchiMate');
  assert.strictEqual(ev('eaDiagramOn()'), true, 'and it opens on the diagram, not the dots and lines');
  assert(ev("entries.some(e=>e.id==='sx-e-cart')"));
  for (let i = 0; i < ev('TOUR.length'); i++) {
    ev(`goTour(${i})`); await sleep(120);
    assert(ev("$('#tour-card').innerHTML").includes(ev(`TOUR[${i}].title.replace(/&/g,'&amp;')`)), 'step ' + i + ' renders');
    if (i >= 1 && i <= 5) assert.strictEqual(ev("eaDiagramOn()||viewMode!=='map'"), true);
  }
  ev('goTour(1)'); assert.strictEqual(!!ev('TOUR[1].expect()'), false); ev("focus('sx-e-cart')"); assert.strictEqual(!!ev('TOUR[1].expect()'), true);
  ev('goTour(2)'); assert.strictEqual(!!ev('TOUR[2].expect()'), false); ev("focusLink(derived.edges.find(x=>x.kind==='link'&&x.a==='sx-e-cart').id)"); assert.strictEqual(!!ev('TOUR[2].expect()'), true);
  ev('goTour(3)'); assert.strictEqual(!!ev('TOUR[3].expect()'), false); ev("eaOpenPair({a:'sx-e-sales',b:'sx-e-log'})"); assert.strictEqual(!!ev('TOUR[3].expect()'), true);
  ev('goTour(5)'); assert.strictEqual(ev("!$('#modal').hidden"), true, 'the Enterprise settings step opens Settings');
  await ev('endTutorial()'); await sleep(80);
  assert.deepStrictEqual(seen.done, ['classic', 'enterprise']);
  assert.strictEqual(ev('eaCfg.on'), true, 'back in the Enterprise file'); assert.strictEqual(ev('eaDiagramOn()'), true);
  assert.strictEqual(ev("$('#modal').hidden"), true, 'Settings closed again');

  // an Enterprise file reopened later: no second tutorial
  ev("window.__p=openFlow('/tmp/new2.orbweave')"); await ev('window.__p'); await sleep(900);
  assert.strictEqual(ev('tourOn'), false);

  // ---- tutorial from the start screen leaves the user where they were ----
  const snap = () => ev('JSON.stringify(Object.assign(serialize(),{savedAt:0}))');
  const mine = snap();
  ev("window.__p=startTutorial({mode:'classic'})"); await sleep(400);
  assert.strictEqual(ev('tourMode'), 'classic'); assert.strictEqual(ev('eaCfg.on'), false, 'practice follows the chosen tour, not the open file');
  await ev('endTutorial()'); await ev('window.__p'); await sleep(80);
  assert.strictEqual(ev('eaCfg.on'), true, 'the open Enterprise file is restored');
  assert.strictEqual(ev('eaDiagramOn()'), true);
  assert.strictEqual(snap(), mine, 'the user\'s own model is byte-for-byte what it was before the tour');

  // ---- switching a file between modes keeps the data ----
  ev("loadData({app:'orbweave',v:1,types:[{id:'p',name:'Person',color:'#ff7eb6',shape:'circle'}],relations:[{id:'part',name:'is part of',inverse:'contains'}],entries:[{id:'a',type:'p',name:'Ann',links:[]},{id:'b',type:'p',name:'Bob',links:[{id:'l1',to:'a',rel:'part'}]}]});derive();seedPositions();renderHud();");
  assert.strictEqual(ev('eaCfg.on'), false); assert.strictEqual(ev('eaDiagramOn()'), false, 'an old file is the free map');
  ev("openSettings('ea')");
  const on = ev("$('[data-eaon]')"); on.checked = true; on.dispatchEvent(new w.Event('change', { bubbles: true }));
  assert.strictEqual(ev('eaDiagramOn()'), true, 'switching on gives the diagram');
  const off = ev("$('[data-eaon]')"); off.checked = false; off.dispatchEvent(new w.Event('change', { bubbles: true }));
  assert.strictEqual(ev('eaDiagramOn()'), false, 'switching off gives the free map back');
  assert.strictEqual(ev('entries.length'), 2); assert.strictEqual(ev("entries.find(e=>e.id==='b').links.length"), 1, 'nothing was lost either way');
  ev('closeModal()');

  // ---- documentation ----
  click('#b-help'); await sleep(60);
  assert.strictEqual(ev('docsOpen()'), true, 'the ? button opens the documentation');
  assert(ev("$('#dv-list').querySelectorAll('[data-dvgo]').length") >= 20, 'every chapter is listed');
  const total = ev('DOCS.length');
  for (let i = 0; i < total; i++) { ev(`DV.id=DOCS[${i}].id;DV.q='';dvRender()`); assert(ev("$('#dv-body').textContent.length") > 150, 'chapter ' + i + ' renders'); }
  ev("openDocs('ent-diagram')"); assert.strictEqual(ev("$('#dv-h').textContent"), 'Reading the diagram');
  // links between chapters
  ev("openDocs('ent-overview')"); assert.strictEqual(ev("$('#dv-h').textContent"), 'Enterprise mode in one page');
  click('#dv-body [data-doc]'); assert.notStrictEqual(ev("$('#dv-h').textContent"), 'Enterprise mode in one page', 'an in-text link opens its chapter');
  // search finds, highlights, and ranks a title match first
  ev("openDocs('welcome')");
  const q = ev("$('#dv-q')"); q.value = 'model check'; q.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(30);
  assert(ev("$('#dv-list').querySelectorAll('[data-dvgo]').length") >= 1, 'search returns chapters');
  assert(ev("$('#dv-list').innerHTML").includes('Model check'), 'the chapter about it is found');
  assert(ev("$('#dv-body').querySelectorAll('mark').length") >= 1, 'matches are highlighted');
  q.value = 'zzzzqqq'; q.dispatchEvent(new w.Event('input', { bubbles: true })); assert(ev("$('#dv-list').innerHTML").includes('Nothing matches'));
  // the documentation owns the keyboard while open
  key('f'); // Orbweave's own F shortcut must not fire behind the open documentation
  key('Escape', ev("$('#dv-q')")); assert.strictEqual(ev('docsOpen()'), true, 'first Esc clears the search box');
  key('Escape', ev("$('.dvbox')")); assert.strictEqual(ev('docsOpen()'), false, 'Esc closes it');
  // opens from the keyboard too
  key('?'); assert.strictEqual(ev('docsOpen()'), true); click('[data-dvclose]'); assert.strictEqual(ev('docsOpen()'), false);

  // ---- both tutorials and both docs are reachable from Settings ----
  ev("openSettings('help')");
  const h = ev("$('#mbox').innerHTML"); assert(h.includes('data-d="tour-classic"') && h.includes('data-d="tour-enterprise"') && h.includes('Documentation'));
  ev('closeModal()');

  assert.deepStrictEqual(errors, [], 'no script errors: ' + errors.join('\n'));
  console.log('modes tests ok');
  process.exit(0);
})().catch(e => { console.error(e); console.error(errors); process.exit(1); });
