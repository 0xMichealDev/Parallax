const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const html = read('app/dashboard.html');
const scene = html.match(/<section class="station-map"[\s\S]*?<\/section>/)[0];
const script = read('public/dashboard-station.js');

test('the unenhanced map exposes all six links with no flight player', () => {
  assert.match(scene, /role="tablist"[^>]* hidden>/);
  assert.match(scene, /station-map\.webp"[^>]*loading="lazy"/);
  assert.doesNotMatch(html, /dashboard-flight|data-journey-step|flight-(hd|mobile)\.mp4/);
  assert.doesNotMatch(script, /scroll|wheel|touchmove|requestAnimationFrame|setInterval/);
  const ports = scene.split('<div class="station-port"').slice(1);
  assert.equal(ports.length, 3);
  const links = ports.map(port => {
    assert.doesNotMatch(port, /\bhidden\b(?!="true")|\binert\b/);
    return [...port.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  });
  assert.deepEqual(links, [
    ['/planets#atlas-port', '/terminal'], ['/control#wallet', '/replay'],
    ['/explore?bounty=1#walk-on-earth', '/explore#walk-on-earth']
  ]);
});

function fixture(missing) {
  let focused;
  function node(attributes) {
    const el = new EventTarget();
    el.id = attributes.id;
    el.setAttribute = (name, value) => { attributes[name] = value; };
    el.getAttribute = name => attributes[name];
    el.focus = () => { focused = el; };
    return el;
  }
  const tabs = [...scene.matchAll(/<button [^>]+>/g)].map(([tag]) =>
    node(Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, k, v]) => [k,v]))));
  const panels = [...scene.matchAll(/class="station-port" id="([^"]+)"/g)].map(([, id]) => node({id}));
  const list = {hidden:true, querySelectorAll: selector => selector === '[role="tab"]' ? tabs : []};
  const document = {
    querySelector: selector => selector === '#dashboard-journey .station-markers' ? list : null,
    getElementById: id => id === missing ? null : panels.find(port => port.id === id)
  };
  vm.runInNewContext(script, {document});
  function key(i, value) {
    const e = Object.assign(new Event('keydown', {cancelable:true}), {key:value});
    tabs[i].dispatchEvent(e);
    return e.defaultPrevented;
  }
  function check(selected) {
    assert.equal(list.hidden, false);
    assert.equal(tabs.length, 3);
    tabs.forEach((tab,i) => {
      assert.equal(tab.tabIndex, i === selected ? 0 : -1);
      assert.equal(tab.getAttribute('aria-selected'), String(i === selected));
      assert.equal(panels[i].getAttribute('aria-labelledby'), tab.id);
      assert.equal(panels[i].getAttribute('role'), 'tabpanel');
      assert.equal(panels[i].hidden, i !== selected);
    });
  }
  return {key, tabs, panels, list, check, focused: () => focused};
}

test('station opens first and every marker reveals only the matching panel', () => {
  const f = fixture();
  f.check(1);
  for (const i of [2, 0, 1]) {
    f.tabs[i].dispatchEvent(new Event('click'));
    f.check(i);
  }
});

test('arrow keys wrap, Home and End move focus, and page scrolling stays native', () => {
  const f = fixture();
  for (const [from,key,to] of [[1,'End',2],[2,'ArrowRight',0],[0,'ArrowLeft',2],[2,'Home',0]]) {
    assert.equal(f.key(from,key), true);
    f.check(to);
    assert.equal(f.focused(), f.tabs[to]);
  }
  for (const key of ['ArrowDown','ArrowUp','PageDown','Tab']) assert.equal(f.key(0,key), false);
  f.check(0);
});

test('incomplete markup retains the available links and hides the controls', () => {
  const f = fixture('port-station');
  assert.equal(f.list.hidden, true);
  assert.ok(f.panels.every(panel => !panel.hidden));
});
