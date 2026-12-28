import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {workspaceShell} from './app/workspace-shell.ts';

const read = name => readFileSync(new URL(name,import.meta.url),'utf8');
const html = workspaceShell(read('./app/dashboard.html'),'overview');
const css = read('./public/dashboard-desk.css');
assert.doesNotMatch(html, /id="home-market"|data-home-feed=|Market Radar/);
assert.doesNotMatch(css, /#home-market|\.radar-pool/);
assert.match(html, /id="home-token-search" action="\/terminal" method="get"/);
assert.match(html, /id="home-token-input" name="token"/);
assert.match(html, /href="\/terminal\?token=8B2G4oiTKZKbSVTKPAP7Cfe6zAsEtrySCYcX9M2kpump"/);
assert.match(html, /href="\/dashboard-desk\.css\?v=268"/);
assert.match(html, /id="layout-signin"[^>]+return_to=%2F%3Fview%3Ddashboard"/);
assert.ok(css.includes(':has([data-dashboard-panel="premium"][hidden])'));
assert.ok(css.includes('[data-compare-look]'));
const keys = [...html.matchAll(/data-dashboard-panel="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(keys.sort(),['community','continue','ecosystem','examples','following','milestone','overview','premium','reports','tools']);
for (const href of ['/terminal','/control#wallet','/planets#atlas-port','/explore?bounty=1#walk-on-earth']) {
  assert.ok(html.includes('href="'+href+'"'));
}
console.log('Verified dashboard cleanup, token research, sign-in destination, comparison rules, shortcuts and saved layout keys.');
