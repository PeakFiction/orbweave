'use strict';
/* Builds docs/documentation.html from the same text the app shows (renderer/docs-content.js).
   Run:  node tools/build-docs.js        (writes docs/documentation.html)
   The test suite fails if the written file is out of date, so the two cannot drift apart. */
const fs = require('fs');
const path = require('path');
const { DOCS, DOCS_GROUPS } = require('../renderer/docs-content.js');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tag = m => (m === 'classic' ? 'Classic mode' : m === 'enterprise' ? 'Enterprise mode' : 'Both modes');
function build() {
  const toc = DOCS_GROUPS.map(([g, name]) => {
    const items = DOCS.filter(c => c.group === g);
    return items.length ? `<div class="g">${esc(name)}</div>` + items.map(c => `<a href="#${c.id}">${esc(c.title)}</a>`).join('') : '';
  }).join('');
  const body = DOCS.map(c => `<section id="${c.id}"><h2>${esc(c.title)} <span class="tag ${c.mode}">${tag(c.mode)}</span></h2>${c.html.replace(/<a href="#" data-doc="([^"]+)">/g, '<a href="#$1">')}</section>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Orbweave documentation</title>
<style>
:root{--ink:#e8ecf8;--ink2:#9aa6c6;--ink3:#5d6a8c;--line:rgba(255,255,255,.1);--accent:#7aa2ff}
*{box-sizing:border-box}body{margin:0;background:#05070f;color:var(--ink2);font:15px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,system-ui,sans-serif}
nav{position:fixed;top:0;left:0;bottom:0;width:280px;overflow:auto;padding:22px 14px;border-right:1px solid var(--line);background:#080c1a}
nav h1{margin:0 8px 14px;font-size:13px;letter-spacing:.3em;color:var(--ink)}
nav .g{margin:16px 8px 4px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink3);font-weight:600}
nav a{display:block;padding:5px 10px;border-radius:8px;color:var(--ink2);text-decoration:none;font-size:14px}nav a:hover{background:rgba(255,255,255,.06);color:var(--ink)}
main{margin-left:280px;max-width:860px;padding:34px 40px 80px}
section{padding-bottom:20px;border-bottom:1px solid var(--line);margin-bottom:26px}
h2{color:var(--ink);font-size:24px;margin:0 0 8px}h3{color:var(--ink);font-size:16px;margin:22px 0 6px}
.tag{font-size:11px;letter-spacing:.08em;text-transform:uppercase;padding:3px 9px;border-radius:999px;border:1px solid var(--line);color:var(--ink2);vertical-align:middle;margin-left:8px}
.tag.enterprise{border-color:#b79cff;color:#cdbdff}.tag.classic{border-color:#4cc9f0;color:#9ddcf3}
b{color:var(--ink)}a{color:var(--accent)}code,pre{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;background:rgba(255,255,255,.07);border-radius:6px}code{padding:1px 6px}pre{padding:10px 12px;overflow:auto}
kbd{font:inherit;font-size:12.5px;padding:1px 6px;border-radius:6px;border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--ink)}
.tip{margin:14px 0;padding:10px 14px;border-radius:12px;border:1px solid rgba(122,162,255,.4);background:rgba(122,162,255,.08)}
.dt{width:100%;border-collapse:collapse;margin:10px 0;font-size:14px}.dt th,.dt td{text-align:left;vertical-align:top;padding:7px 10px;border-bottom:1px solid var(--line)}.dt th{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3)}.dt td:first-child{color:var(--ink);width:28%}
@media(max-width:800px){nav{position:static;width:auto;border:0}main{margin:0;padding:20px}}
</style></head><body>
<nav><h1>ORBWEAVE</h1>${toc}</nav>
<main><p style="color:var(--ink3);margin-top:0">This is the same text as Orbweave's built-in documentation (the ? button).</p>
${body}</main></body></html>
`;
}
module.exports = { build };
if (require.main === module) {
  const out = path.join(__dirname, '..', 'docs', 'documentation.html');
  fs.writeFileSync(out, build());
  console.log('wrote', out);
}
