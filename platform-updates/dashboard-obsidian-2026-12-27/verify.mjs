import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {workspaceShell} from './app/workspace-shell.ts';
const css = readFileSync(new URL('./public/dashboard-desk.css', import.meta.url), 'utf8');
assert.match(css, /body\.workspace-shell\.prlx-system\.dashboard-desk\s*\{/);
for (const [variable,value] of Object.entries({'desk-bg':'#080809','desk-panel':'#111113','desk-rule':'#34343a','prlx-raised':'#1b1b1f','prlx-ink':'#f4f4f5','prlx-muted':'#a1a1aa','prlx-accent':'#a78bfa'})) {
  assert.ok(css.includes('--'+variable+': '+value+';'), 'Missing palette token '+variable);
}
assert.ok(css.includes('/assets/dashboard-orbit/emblem.webp'));
assert.match(css, /@media\s*\(/);
const fixture='<html><head><title>Dashboard</title></head><body class="premium-dashboard dashboard-desk"><main id="main"></main></body></html>';
assert.match(workspaceShell(fixture,'overview'), /href="\/dashboard-desk\.css\?v=267"/);
assert.doesNotMatch(workspaceShell(fixture,'terminal'), /dashboard-desk\.css\?v=267/);
console.log('Verified dashboard-only Obsidian palette, artwork reference, responsive styling and v267 stylesheet.');
