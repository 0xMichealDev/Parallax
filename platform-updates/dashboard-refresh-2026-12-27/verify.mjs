import assert from 'node:assert/strict';
import {workspaceShell} from './app/workspace-shell.ts';
import {readFileSync} from 'node:fs';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const html = workspaceShell(read('./app/dashboard.html'), 'overview');
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const panels = [...html.matchAll(/data-dashboard-panel="([^"]+)"/g)].map((m) => m[1]);

for (const id of ['home-token-search', 'home-token-input', 'home-market', 'home-market-list',
  'home-market-refresh', 'dashboard-panels', 'layout-customize', 'watch-dashboard-tour',
  'dashboard-tour', 'dashboard-journey']) {
  assert.equal(ids.filter((value) => value === id).length, 1, 'Expected a single #' + id);
}

assert.equal(panels.length, new Set(panels).size, 'Every saved panel must have a unique key');
for (const key of ['overview', 'tools', 'continue', 'following', 'ecosystem', 'premium',
  'examples', 'community', 'milestone', 'reports']) {
  assert.ok(panels.includes(key), 'Missing saved panel ' + key);
}
for (const feed of ['trending', 'new']) {
  assert.ok(html.includes('data-home-feed="' + feed + '"'), 'Missing market tab ' + feed);
}
for (const route of ['/terminal', '/control#wallet', '/planets#atlas-port', '/explore?bounty=1#walk-on-earth']) {
  assert.ok(html.includes('href="' + route + '"'), 'Missing destination ' + route);
}
assert.match(html, /<form id="home-token-search" action="\/terminal" method="get">/);
assert.match(html, /id="home-token-input" name="token"/);
assert.match(html, /href="\/terminal\?token=8B2G4oiTKZKbSVTKPAP7Cfe6zAsEtrySCYcX9M2kpump"/);
assert.match(html, /href="\/dashboard-desk\.css\?v=266"/);
for (const name of ['sunrise', 'sunrise-small', 'terminal', 'wallet', 'atlas', 'earthbound', 'emblem']) {
  const path = '/assets/dashboard-orbit/' + name + '.webp';
  assert.ok(html.includes(path), 'Missing dashboard illustration ' + name);
  const image = readFileSync(new URL('./public' + path, import.meta.url));
  assert.equal(image.toString('ascii', 0, 4), 'RIFF');
  assert.equal(image.toString('ascii', 8, 12), 'WEBP');
  assert.equal(image.readUInt32LE(4) + 8, image.length, 'Incomplete image ' + path);
}
console.log('Verified dashboard rendering, illustrations, token lookup, market tabs, saved panel keys, destinations and tour controls.');
