'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const EA = require('../renderer/ea.js');
const TABLE = require('../renderer/ea-table.js');

// ---- catalog and table agree
assert.strictEqual(EA.EL_LIST.length, 60, '60 ArchiMate 3.2 element types (junctions excluded)');
for (const [k, d] of Object.entries(EA.ELEMENTS)) {
  assert(TABLE[k], 'table row for ' + k);
  assert(EA.LAYER[d.layer], 'layer of ' + k);
  assert(/^#[0-9a-f]{6}$/i.test(d.color), 'colour of ' + k);
}
for (const src of Object.keys(TABLE)) {
  if (src === 'Junction' || src === 'Relationship') continue;
  assert(EA.ELEMENTS[src], 'table source is a known element: ' + src);
  for (const [letters, targets] of TABLE[src]) {
    for (const ch of letters) assert(EA.LETTER[ch], 'known letter ' + ch);
    for (const t of targets) if (t !== 'Junction' && t !== 'Relationship') assert(EA.ELEMENTS[t], 'table target known: ' + t);
  }
}
assert.strictEqual(EA.REL_ORDER.length, 11);
for (const k of EA.REL_ORDER) assert(EA.RELS[k] && EA.RELS[k].phrase && EA.RELS[k].inverse, k);

// ---- the relationship table, spot checks
assert(EA.isLegal('ApplicationComponent', 'ApplicationComponent', 'Flow'));
assert(EA.isLegal('ApplicationComponent', 'Capability', 'Realization'));
assert(!EA.isLegal('ApplicationComponent', 'Capability', 'Flow'));
assert.deepStrictEqual(EA.legalRels('Capability', 'ApplicationComponent'), ['Association']);
assert(EA.isLegal('Grouping', 'ApplicationComponent', 'Aggregation'));
assert(!EA.isLegal('Nope', 'ApplicationComponent', 'Flow'));
assert(!EA.isLegal('ApplicationComponent', 'ApplicationComponent', 'Nope'));
assert.strictEqual(EA.elKey('Capability'), 'Capability');
assert.strictEqual(EA.elKey('<script>'), '');
assert.strictEqual(EA.relKey('__proto__'), '');
assert.strictEqual(EA.elKey('constructor'), '');

// ---- config normalising
assert.deepStrictEqual(EA.normCfg(), { on: false, strict: false, diagram: true, staleDays: 365, version: '3.2' });
assert.strictEqual(EA.normCfg({ diagram: false }).diagram, false);
assert.strictEqual(EA.normCfg({ diagram: 0 }).diagram, true, 'only an explicit false turns the diagram off');
assert.strictEqual(EA.normCfg({ staleDays: 5 }).staleDays, 30);
assert.strictEqual(EA.normCfg({ staleDays: 1e9 }).staleDays, 3650);
assert.strictEqual(EA.normCfg({ staleDays: 'x' }).staleDays, 365);
assert.strictEqual(EA.normCfg({ on: 1, strict: 'y' }).on, true);

// ---- sample model
const mkModel = () => ({
  types: [
    { id: 't1', name: 'Application', fields: [{ key: 'f1', label: 'Vendor', kind: 'text' }], ea: { el: 'ApplicationComponent' } },
    { id: 't2', name: 'Group', fields: [], ea: { el: 'Grouping' } },
    { id: 't3', name: 'Data', fields: [], ea: { el: 'DataObject' } },
    { id: 't4', name: 'Cap', fields: [], ea: { el: 'Capability' } },
    { id: 't5', name: 'Loose', fields: [] }],
  relations: [
    { id: 'r1', name: 'sends data to', inverse: 'receives from', sym: false, flow: true, fields: [{ key: 'data', label: 'What moves', kind: 'text' }, { key: 'm', label: 'Communication Type', kind: 'choice' }], ea: { rel: 'Flow', rev: false } },
    { id: 'r2', name: 'is part of', inverse: 'contains', sym: false, fields: [], ea: { rel: 'Aggregation', rev: true } },
    { id: 'r3', name: 'reads', inverse: 'is read by', sym: false, fields: [{ key: 'am', label: 'Access mode', kind: 'choice' }], ea: { rel: 'Access', rev: false } },
    { id: 'r4', name: 'bogus flow', inverse: 'x', sym: false, fields: [], ea: { rel: 'Flow', rev: false } },
    { id: 'r5', name: 'is related to', inverse: 'is related to', sym: true, fields: [], ea: { rel: 'Association', rev: false } },
    { id: 'r6', name: 'unmapped', inverse: 'u', sym: false, fields: [] }],
  entries: [
    { id: 'e1', type: 't1', name: 'App A & <B>', desc: 'doc "text"', status: 'Active', owner: 'Ops', reviewed: '2024-01-01', custom: { f1: 'Acme' },
      links: [{ id: 'l1', to: 'e2', rel: 'r1', note: 'n', d: { data: 'orders', m: 'API' } }, { id: 'l2', to: 'e3', rel: 'r2', d: {} }, { id: 'l3', to: 'e4', rel: 'r3', d: { am: 'Read and write' } },
        { id: 'l4', to: 'e4', rel: 'r4', d: {} }, { id: 'l5', to: 'e5', rel: 'r1', d: {} }, { id: 'l6', to: 'e2', rel: 'r6', d: {} }, { id: 'l7', to: 'e2', rel: 'r5', d: {} }],
      plateau: 'target', adm: 'C', urls: [] },
    { id: 'e2', type: 't1', name: 'App B', desc: '', status: 'Retired', links: [], custom: {} },
    { id: 'e3', type: 't2', name: 'Group \u0001 ctrl', desc: '', links: [], custom: {} },
    { id: 'e4', type: 't3', name: 'Data1', desc: '', links: [], custom: {} },
    { id: 'e5', type: 't5', name: 'Loose thing', desc: '', links: [], custom: {} }],
  ea: { on: true },
});

// ---- audit
const m = mkModel();
const a = EA.audit(m, Date.parse('2026-06-01'));
assert.strictEqual(a.links, 7);
assert.strictEqual(a.invalid.length, 1, 'only "bogus flow" AppComponent->DataObject is illegal');
assert.strictEqual(a.invalid[0].link.id, 'l4');
assert(a.invalid[0].legal.includes('Access'));
assert.strictEqual(a.unmappedLinks, 2, 'link to the untyped entry and the unmapped connection type');
assert.strictEqual(a.ok, 4);
assert.deepStrictEqual(a.unmappedEntries.map(e => e.id), ['e5']);
assert.deepStrictEqual(a.unmappedRels.map(r => r.id), ['r6']);
assert(a.noOwner.some(e => e.id === 'e3') && !a.noOwner.some(e => e.id === 'e1'));
assert(!a.noOwner.some(e => e.id === 'e2'), 'retired entries are left out of governance checks');
assert(a.stale.some(e => e.id === 'e1'), '2024-01-01 is overdue at 2026-06-01');
// direction: "is part of" is reversed, so the group is the ArchiMate source
const li = EA.linkInfo(m.entries[0], m.entries[0].links[1], new Map(m.entries.map(e => [e.id, e])), new Map(m.types.map(t => [t.id, t])), new Map(m.relations.map(r => [r.id, r])));
assert.strictEqual(li.status, 'ok'); assert.strictEqual(li.src, 'Grouping'); assert.strictEqual(li.sourceEntry.id, 'e3'); assert.strictEqual(li.targetEntry.id, 'e1');
// entry-level override beats the category
const ov = mkModel(); ov.entries[4].eaEl = 'Node';
assert.strictEqual(EA.audit(ov).unmappedEntries.length, 0);

// ---- export
const out = EA.toExchangeXML(m, { name: 'Test <model>' });
const s = out.stats;
assert.strictEqual(s.elements, 4); assert.strictEqual(s.skippedEntries, 1);
assert.strictEqual(s.downgraded, 1, 'illegal link is exported as Association');
assert(s.skippedLinks >= 2);
assert(out.xml.startsWith('<?xml'));
assert(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(out.xml), 'control characters stripped');
assert(out.xml.includes('App A &amp; &lt;B&gt;'));
assert(out.xml.includes('Test &lt;model&gt;'));
assert(out.xml.includes('xsi:type="Aggregation"') && out.xml.includes('xsi:type="Association"'));
// the reversed relation is written whole -> part: source is the group e3
assert(/<relationship identifier="id-l2" source="id-e3" target="id-e1" xsi:type="Aggregation"/.test(out.xml), out.xml.match(/<relationship[^>]*id-l2[^>]*>/)[0]);
assert(/accessType="ReadWrite"/.test(out.xml) || !out.xml.includes('id-l3'), 'access mode written');
const xsd = process.env.ORB_ARCHIMATE_XSD;
if (xsd && fs.existsSync(xsd)) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'orb-ea-'));
  try {
    fs.writeFileSync(path.join(tmp, 'm.xml'), out.xml);
    const v = spawnSync('xmllint', ['--noout', '--schema', xsd, path.join(tmp, 'm.xml')], { encoding: 'utf8' });
    assert.strictEqual(v.status, 0, v.stderr);
    console.log('exchange file validates against the Open Group schema');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
} else console.log('schema validation skipped (set ORB_ARCHIMATE_XSD to archimate3_Model.xsd to run it)');

// ---- parse + merge: round trip
const parsed = EA.parseExchange(out.xml);
assert.strictEqual(parsed.elements.length, 4);
assert.strictEqual(parsed.name, 'Test <model>');
const same = EA.mergeImport(JSON.parse(JSON.stringify(m)), parsed, {});
assert.strictEqual(same.stats.added, 0); assert.strictEqual(same.stats.updated, 4);
assert.strictEqual(same.stats.linksAdded, 0, 'known identifiers update in place');
assert.strictEqual(same.stats.connectionTypesAdded, 0);
assert.strictEqual(same.model.entries.length, m.entries.length, 'nothing deleted, the untyped entry survives');
assert.strictEqual(same.model.entries.find(e => e.id === 'e1').name, 'App A & <B>');
// into an empty model
const fresh = EA.mergeImport({ types: [], relations: [], entries: [] }, parsed, {});
assert.strictEqual(fresh.stats.added, 4);
assert.strictEqual(fresh.model.ea.on, true);
const fa = EA.audit(fresh.model);
assert.strictEqual(fa.entries, 4);
assert.strictEqual(fa.invalid.length, 0, 'downgraded link came back as a legal Association');
assert(fa.links >= 3);
const e1 = fresh.model.entries.find(e => e.name === 'App A & <B>');
assert.strictEqual(e1.owner, 'Ops'); assert.strictEqual(e1.status, 'Active'); assert.strictEqual(e1.plateau, 'target'); assert.strictEqual(e1.adm, 'C');
// new content merged into an existing model, nothing removed
const ext = JSON.parse(JSON.stringify(m));
const merged = EA.mergeImport(ext, { name: 'x', warnings: [], hasViews: false,
  elements: [{ id: 'id-new1', type: 'Node', name: 'Server 1', doc: 'd', props: [['Owner', 'Infra']] }],
  relationships: [{ id: 'id-nr1', type: 'Serving', source: 'id-new1', target: 'id-e1', name: '', doc: '', props: [], accessType: '', modifier: '', isDirected: false }] }, {});
assert.strictEqual(merged.stats.added, 1); assert.strictEqual(merged.stats.linksAdded, 1);
assert.strictEqual(merged.model.entries.length, m.entries.length + 1);
assert.strictEqual(merged.model.entries.find(e => e.name === 'Server 1').owner, 'Infra');
assert.strictEqual(EA.audit(merged.model).invalid.length, 1, 'new Node->AppComponent Serving is legal; the earlier bad link is still the only invalid one');

// ---- hostile input
const bad = [
  '<?xml version="1.0"?><!DOCTYPE m [<!ENTITY x SYSTEM "file:///etc/passwd">]><model xmlns="http://www.opengroup.org/xsd/archimate/3.0/"><name>&x;</name></model>',
  '<?xml version="1.0"?><!DOCTYPE lolz [<!ENTITY a "aaaa"><!ENTITY b "&a;&a;&a;">]><model xmlns="http://www.opengroup.org/xsd/archimate/3.0/"><name>&b;</name></model>',
  '<html></html>', '', 'not xml at all', '<model><elements>'];
for (const t of bad) assert.throws(() => EA.parseExchange(t), 'rejects: ' + t.slice(0, 40));
const deep = '<model xmlns="http://www.opengroup.org/xsd/archimate/3.0/">' + '<a>'.repeat(5000) + '</a>'.repeat(5000) + '</model>';
assert.throws(() => EA.parseExchange(deep), 'deep nesting rejected, not a stack overflow');
const unknown = EA.parseExchange('<model xmlns="http://www.opengroup.org/xsd/archimate/3.0/" identifier="id-m"><name xml:lang="en">M</name><elements><element identifier="id-j" xsi:type="AndJunction" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"/><element identifier="id-p" xsi:type="__proto__" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><name xml:lang="en">P</name></element></elements></model>');
assert.strictEqual(unknown.elements.filter(e => !e.skipped).length, 0);
assert(unknown.warnings.length >= 2);

// ---- starter pack and hints
const pack = EA.starterConnections({ relations: [] });
assert.strictEqual(pack.length, 11);
assert.strictEqual(EA.starterConnections({ relations: pack }).length, 0, 'idempotent');
assert.strictEqual(EA.suggestElement('Application Group'), 'ApplicationComponent');
assert.strictEqual(EA.suggestElement('System Group'), 'Grouping');
assert.strictEqual(EA.suggestElement('Architecture Building Block'), 'Capability');
assert.strictEqual(EA.suggestElement('Trigger'), 'ApplicationProcess');
assert.strictEqual(EA.suggestElement('zzz'), '');
assert.strictEqual(EA.togafDomain('ApplicationComponent'), 'Application');

// ---- domains
assert.deepStrictEqual(EA.DOMAINS.map(d => d[0]), ['business', 'application', 'data', 'technology']);
assert.strictEqual(EA.domainOfEl('BusinessProcess'), 'business');
assert.strictEqual(EA.domainOfEl('Capability'), 'business');
assert.strictEqual(EA.domainOfEl('ApplicationComponent'), 'application');
assert.strictEqual(EA.domainOfEl('DataObject'), 'data');
assert.strictEqual(EA.domainOfEl('Node'), 'technology');
assert.strictEqual(EA.domainOfEl('Grouping'), '', 'a grouping has no domain of its own');
assert.strictEqual(EA.domainOfEl(''), '');
assert.strictEqual(EA.domKey('nonsense'), ''); assert.strictEqual(EA.domKey('data'), 'data'); assert.strictEqual(EA.domKey({}), '');
{
  const dm = mkModel();
  for (const e of dm.entries) delete e.domain;
  const before = EA.audit(dm);
  assert.strictEqual(before.noDomain.length, dm.entries.length, 'nothing has a domain yet');
  const n = EA.fillDomains(dm);
  const after = EA.audit(dm);
  assert.strictEqual(after.noDomain.length, dm.entries.length - n, 'the rest cannot be worked out');
  assert(n > 0 && Object.values(after.byDomain).reduce((a, b) => a + b, 0) === n);
  // a category's own domain beats its element; an entry's own domain beats both
  const t = dm.types.find(x => x.ea && x.ea.el); t.domain = 'data';
  const e = dm.entries.find(x => x.type === t.id); delete e.domain;
  assert.strictEqual(EA.suggestDomain(e, new Map(dm.types.map(x => [x.id, x]))), 'data');
  e.domain = 'technology';
  assert.strictEqual(EA.suggestDomain(e, new Map(dm.types.map(x => [x.id, x]))), 'technology');
  assert.strictEqual(EA.fillDomains(dm) >= 0, true);
  assert.strictEqual(e.domain, 'technology', 'filling never overwrites a domain that is set');
  // exchange file round trip keeps it, even on an entry with no category
  const m2 = mkModel(); m2.entries[0].domain = 'data'; m2.entries[0].type = ''; m2.entries[0].eaEl = 'DataObject';
  const x = EA.toExchangeXML(m2, { name: 'd' });
  assert(x.xml.includes('Orbweave domain'), 'domain is written as a property');
  const back = EA.mergeImport({ types: [], relations: [], entries: [] }, EA.parseExchange(x.xml), {});
  assert(back.model.entries.some(en => en.domain === 'data'), 'domain survives the round trip');
  assert(back.model.entries.every(en => !en.domain || EA.DOMAIN[en.domain]), 'only real domains come back');
}
console.log('ea tests ok');
