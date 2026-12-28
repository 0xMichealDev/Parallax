import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {workspaceShell} from './app/workspace-shell.ts';

const read = name => readFileSync(new URL(name,import.meta.url),'utf8');
const html = workspaceShell(read('./app/dashboard.html'),'overview');
const css = read('./public/dashboard-desk.css');
assert.doesNotMatch(html, /dashboard-flight|data-journey-(?:chapter|step)|flight-(?:mobile|hd)\.mp4/);
assert.match(html, /href="#dashboard-journey"/);
assert.match(html, /href="\/dashboard-desk\.css\?v=269"/);
assert.match(html, /src="\/dashboard-station\.js\?v=269" defer/);
assert.match(html, /src="\/dashboard-tour\.js\?v=1" defer/);
assert.match(css, /#dashboard-journey\.station-map\s*\{\s*height:auto;min-height:0/);
const scene=html.match(/<section class="station-map" id="dashboard-journey"[\s\S]*?<\/section>/)[0];
assert.equal([...scene.matchAll(/role="tab"/g)].length,3);
assert.match(scene,/src="\/assets\/dashboard-orbit\/station-map.webp"/);
const art = readFileSync(new URL('./public/assets/dashboard-orbit/station-map.webp',import.meta.url));
assert.equal(art.toString('ascii',8,12),'WEBP');
for (const href of ['/terminal','/control#wallet','/replay','/planets#atlas-port','/explore?bounty=1#walk-on-earth','/explore#walk-on-earth']) {
  assert.ok(scene.includes('href="'+href+'"'));
}
const keys = [...html.matchAll(/data-dashboard-panel="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(keys.sort(),['community','continue','ecosystem','examples','following','milestone','overview','premium','reports','tools']);
console.log('Verified the dashboard map, artwork, six routes, tour script and saved panel keys.');
