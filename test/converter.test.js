'use strict';
/* Runs the EA converter on a workbook of invented data, then checks the .orbweave it writes:
   decodes it with the real codec, audits it against the ArchiMate table, and validates the exchange export. */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const A = require('../src/orbfile');
const EA = require('../renderer/ea.js');

const py = ['python3', 'python'].find(c => spawnSync(c, ['-c', 'import openpyxl'], { stdio: 'ignore' }).status === 0);
if (!py) { console.log('converter test skipped: python with openpyxl not found'); process.exit(0); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'orb-conv-'));
const xlsx = path.join(tmp, 'dummy.xlsx'), out = path.join(tmp, 'out.orbweave'), plain = path.join(tmp, 'plain.orbweave');
try {
  let r = spawnSync(py, [path.join(__dirname, 'make_dummy_workbook.py'), xlsx], { encoding: 'utf8' });
  assert.strictEqual(r.status, 0, r.stderr);
  r = spawnSync(py, ['-I', path.join(__dirname, '..', 'tools', 'sheet_to_orbweave.py'), xlsx, '-o', out], { encoding: 'utf8' });
  assert.strictEqual(r.status, 0, r.stderr + r.stdout);
  const m = A.decode(fs.readFileSync(out)).model;

  // typing
  const el = id => (m.types.find(t => t.id === id).ea || {}).el;
  assert.strictEqual(el('t-abb'), 'Capability');
  assert.strictEqual(el('t-sg'), 'Grouping');
  assert.strictEqual(el('t-ag'), 'ApplicationComponent');
  assert.strictEqual(el('t-app'), 'ApplicationComponent');
  assert.strictEqual(el('t-trg'), 'ApplicationProcess');
  assert.deepStrictEqual(m.relations.find(x => x.id === 'partof').ea, { rel: 'Aggregation', rev: true });
  assert.deepStrictEqual(m.relations.find(x => x.id === 'sends').ea, { rel: 'Flow', rev: false });
  assert.deepStrictEqual(m.relations.find(x => x.id === 'realizes').ea, { rel: 'Realization', rev: false });
  assert.strictEqual(m.ea.on, true);
  assert(m.choices.status.includes('Live') && m.choices.status.includes('Planned'), 'status choices = data + lifecycle starter');

  // governance data
  const by = n => m.entries.find(e => e.name === n);
  assert.strictEqual(by('ORDERS').status, 'Active');
  assert.strictEqual(by('ORDERS').plateau, 'baseline');
  assert.strictEqual(by('CLEARING').plateau, 'target');
  assert.strictEqual(by('CLEARING').status, 'Retired');
  assert.strictEqual(by('REPORTS').plateau, undefined, 'no EA Status text = no guess');
  assert.strictEqual(by('Order Gateway').status, 'Live');
  assert.strictEqual(by('Order Gateway').source, 'Application - Entry');
  assert.strictEqual(by('ORDERS').source, '02 Application Group');
  const realizes = m.entries.flatMap(e => e.links.filter(l => l.rel === 'realizes').map(l => [e.name, m.entries.find(x => x.id === l.to).name]));
  assert.deepStrictEqual(realizes.sort(), [['CLEARING', 'Settlement'], ['ORDERS', 'Order Handling']]);
  assert(/Not In The Tab/.test(r.stdout), 'unmatched building block is reported');

  // every connection legal by the ArchiMate table
  const a = EA.audit(m);
  assert.strictEqual(a.invalid.length, 0, 'invalid: ' + a.invalid.map(i => i.owner.name + ' ' + i.rel.name + ' ' + i.target.name).join('; '));
  assert.strictEqual(a.unmappedEntries.length, 0);
  assert.strictEqual(a.unmappedLinks, 0);
  assert(a.ok > 8, 'links checked: ' + a.ok);

  // export keeps all of them as real relationships
  const x = EA.toExchangeXML(m, { name: 'dummy' });
  assert.strictEqual(x.stats.downgraded, 0);
  assert.strictEqual(x.stats.skippedEntries, 0);
  assert.strictEqual(x.stats.relationships, a.ok);
  const xml = path.join(tmp, 'm.xml');
  fs.writeFileSync(xml, x.xml);
  const xsd = process.env.ORB_ARCHIMATE_XSD; // optional: path to The Open Group's archimate3_Model.xsd (not bundled)
  if (xsd && fs.existsSync(xsd)) {
    const v = spawnSync('xmllint', ['--noout', '--schema', xsd, xml], { encoding: 'utf8' });
    if (v.error) console.log('xmllint not available, schema check skipped'); else assert.strictEqual(v.status, 0, v.stderr);
  }

  // --no-ea gives the old plain map
  r = spawnSync(py, ['-I', path.join(__dirname, '..', 'tools', 'sheet_to_orbweave.py'), xlsx, '-o', plain, '--no-ea'], { encoding: 'utf8' });
  assert.strictEqual(r.status, 0, r.stderr);
  const p = A.decode(fs.readFileSync(plain)).model;
  assert.strictEqual(p.ea, undefined);
  assert(!p.types.some(t => t.ea) && !p.relations.some(t => t.ea));
  assert(!p.relations.some(t => t.id === 'realizes'));
  console.log('converter ok:', m.entries.length, 'entries,', a.links, 'connections,', a.ok, 'allowed by ArchiMate');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
