const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../public/home-market.js'),'utf8');
const START=Date.parse('2026-10-16T23:45:00Z');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function setup({ignoreAbort=false,lookupOnly=false}={}){
 let now=START,id=0,observer;const timers=new Map(),requests=[],nodes=new Map(),events=new Map(),nav=[];
 class Element{
  constructor(tag='div'){this.tagName=tag;this.children=[];this.attributes={};this.dataset={};this.events={};this.value='';this._text='';this.disabled=false;this.hidden=false;}
  set textContent(value){this._text=String(value);this.children=[];}get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ');}
  set innerHTML(value){throw Error('Untrusted HTML insertion: '+value);}
  setAttribute(k,v){this.attributes[k]=String(v);}getAttribute(k){return this.attributes[k]??null;}removeAttribute(k){delete this.attributes[k];}
  append(...items){this.children.push(...items);}replaceChildren(...items){this._text='';this.children=items;}
  addEventListener(k,fn){this.events[k]=fn;}fire(k,event={}){return this.events[k]?.({preventDefault(){},...event});}
  focus(){this.focused=true;}closest(){return null;}querySelectorAll(selector){return selector==='[data-home-feed]'?tabs:[];}
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id);};
 const tabs=['trending','new'].map(mode=>{const el=new Element('button');el.dataset.homeFeed=mode;return el;});
 const document={hidden:false,getElementById:id=>lookupOnly && id==='home-market'?null:get(id),createElement:tag=>new Element(tag),addEventListener:(k,fn)=>events.set(k,fn)};
 class Clock extends Date{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}}
 class IO{constructor(fn){observer=fn;}observe(){}}
 const window={IntersectionObserver:IO,location:{assign:url=>nav.push(url)},addEventListener:(k,fn)=>events.set(k,fn)};
 const context={document,window,IntersectionObserver:IO,Date:Clock,Intl,AbortController,URLSearchParams,encodeURIComponent,console,
  setTimeout:(fn,delay)=>{const key=++id;timers.set(key,{fn,delay,at:now+delay});return key;},clearTimeout:key=>timers.delete(key),
  fetch:(url,options)=>new Promise((resolve,reject)=>{requests.push({url,options,resolve:(data,status=200,headers={})=>resolve({ok:status>=200&&status<300,status,headers:{get:k=>headers[k]??null},json:async()=>data}),reject});if(!ignoreAbort)options.signal.addEventListener('abort',()=>reject(Object.assign(Error('Aborted'),{name:'AbortError'})));})};
 vm.runInNewContext(source,context);
 return {get,tabs,document,requests,events,nav,timers,now:()=>now,
  visible:async value=>{observer([{target:get('home-market'),isIntersecting:value}]);await flush();},
  advance:async ms=>{now+=ms;const due=[...timers].filter(([,v])=>v.at<=now);for(const [key,task]of due)if(timers.delete(key))task.fn();await flush();},
  settle:async(index,data,status=200,headers={})=>{requests[index].resolve(data,status,headers);await flush();},
  all:()=>get('home-market-list').textContent};
}
function snapshot(mode='trending',now=START,extra={}){
 return {mode,source:'CoinGecko',fetchedAt:new Date(now).toISOString(),freshUntil:new Date(now+120000).toISOString(),refreshAfterSeconds:120,pools:[0,1,2,3,4].map(i=>({address:'ABCDE'[i].repeat(32),mint:'12345'[i].repeat(32),symbol:'POOL'+i,pair:'POOL'+i+' / SOL',dex:'test-dex',priceUsd:0.0123,liquidityUsd:10000,volume24hUsd:25000,change24h:i-1})),...extra};
}
test('loads once when visible, renders three real pool links, and treats provider text as text',async()=>{
 const h=setup();assert.equal(h.requests.length,0);await h.visible(true);await h.visible(true);assert.equal(h.requests.length,1);
 const d=snapshot();d.pools[0].symbol='<img onerror=bad()>';d.pools[0].priceUsd=null;d.pools[1].priceUsd=0;d.pools[2].priceUsd=1e-12;
 d.pools.push({address:'valid',mint:'javascript:bad()',symbol:'INVALID'});
 await h.settle(0,d);assert.equal(h.get('home-market-state').textContent,'Snapshot ready');
 assert.equal(h.get('home-market-list').children.length,3);assert.ok(h.all().includes('<img onerror=bad()>'));assert.ok(h.all().includes('Unavailable'));assert.ok(h.all().includes('$0.00'));assert.ok(h.all().includes('$1.00e-12'));
 assert.equal(h.get('home-market-list').children[0].href,'/terminal?token='+'1'.repeat(32));assert.equal(h.get('home-market-refresh').disabled,false);
 const first=h.get('home-market-list').children[0];h.get('home-market-refresh').fire('click');await flush();assert.equal(h.requests.length,1);
 assert.equal(h.get('home-market-list').children[0],first);assert.match(h.get('home-market-status').textContent,/Snapshot is current/);
});
test('search rejects tickers and URLs, trims valid addresses, and never starts a wallet action',async()=>{
 const h=setup(),form=h.get('home-token-search'),input=h.get('home-token-input');
 for(const value of ['PRLX','https://example.com','<script>','0'.repeat(32)]){input.value=value;form.fire('submit');assert.equal(h.nav.length,0);assert.equal(input.getAttribute('aria-invalid'),'true');}
 input.value='  '+'1'.repeat(32)+'  ';input.fire('input');form.fire('submit');
 assert.equal(h.nav[0],'/terminal?token='+'1'.repeat(32));assert.equal(h.requests.length,0);assert.equal(input.getAttribute('aria-invalid'),null);
});
test('switching feeds ignores late responses and reuses an unexpired snapshot on return',async()=>{
 const h=setup({ignoreAbort:true});await h.visible(true);h.tabs[1].fire('click');await flush();assert.equal(h.requests.length,2);
 const newer=snapshot('new');newer.pools[0].symbol='NEWPOOL';await h.settle(1,newer);await h.settle(0,snapshot());assert.ok(h.all().includes('NEWPOOL'));assert.equal(h.tabs[1].getAttribute('aria-pressed'),'true');
 h.tabs[0].fire('click');await flush();assert.equal(h.requests.length,3);await h.settle(2,snapshot());h.tabs[1].fire('click');await flush();assert.equal(h.requests.length,3);assert.ok(h.all().includes('NEWPOOL'));
});
test('a short-lived cached response becomes visibly stale before another request is allowed',async()=>{
 const h=setup();await h.visible(true);await h.settle(0,snapshot('trending',START,{freshUntil:new Date(START+5000).toISOString(),refreshAfterSeconds:5}));
 await h.advance(5001);assert.equal(h.requests.length,1);assert.equal(h.get('home-market-state').textContent,'Older snapshot');
 await h.advance(115000);assert.equal(h.requests.length,2);assert.equal(h.get('home-market-state').textContent,'Updating');
});
test('failed refresh preserves real previous data and does not present it as fresh',async()=>{
 const h=setup();await h.visible(true);await h.settle(0,snapshot());const previous=h.all();await h.advance(120001);assert.equal(h.requests.length,2);
 await h.settle(1,{error:'provider unavailable'},503);assert.equal(h.all(),previous);assert.equal(h.get('home-market-state').textContent,'Older snapshot');assert.equal(h.get('home-market-refresh').disabled,true);
 await h.advance(60000);assert.equal(h.requests.length,2);
});
test('429 cooldown is respected across feeds using Retry-After, including HTTP dates',async()=>{
 const h=setup();await h.visible(true);await h.settle(0,{error:'slow down'},429,{'Retry-After':new Date(START+600000).toUTCString()});
 assert.equal(h.get('home-market-state').textContent,'Unavailable');h.tabs[1].fire('click');await flush();assert.equal(h.requests.length,1);assert.equal(h.get('home-market-refresh').disabled,true);
 await h.advance(599000);assert.equal(h.requests.length,1);await h.advance(1001);assert.equal(h.requests.length,2);assert.equal(h.requests[1].url,'/api/terminal/discovery?mode=new');
});
test('auto-refresh pauses offscreen and in hidden tabs and resumes with a single request',async()=>{
 const h=setup();await h.visible(true);await h.settle(0,snapshot());await h.visible(false);await h.advance(180000);assert.equal(h.requests.length,1);
 h.document.hidden=true;await h.visible(true);assert.equal(h.requests.length,1);h.document.hidden=false;h.events.get('visibilitychange')();h.events.get('visibilitychange')();await flush();assert.equal(h.requests.length,2);
 await h.settle(1,snapshot('trending',h.now()));h.events.get('pagehide')();await h.advance(180000);assert.equal(h.requests.length,2);h.events.get('pageshow')();await flush();assert.equal(h.requests.length,3);
});
test('wrong-mode and invalid-time responses never get a fresh badge; valid empty feeds remain honest',async()=>{
 const h=setup();await h.visible(true);await h.settle(0,snapshot('new'));assert.equal(h.get('home-market-state').textContent,'Unavailable');assert.equal(h.get('home-market-list').children.length,1);
 await h.advance(120001);await h.settle(1,snapshot('trending',h.now(),{fetchedAt:'unknown'}));assert.equal(h.get('home-market-state').textContent,'Unavailable');
 await h.advance(120001);await h.settle(2,snapshot('trending',h.now(),{pools:[]}));assert.equal(h.get('home-market-state').textContent,'Snapshot ready');assert.match(h.all(),/No indexed pools/);
});

test('lookup-only dashboard validates contracts without market requests or polling',async()=>{
 const h=setup({lookupOnly:true});
 const form=h.get('home-token-search'),input=h.get('home-token-input');
 input.value='PRLX';form.fire('submit');
 assert.equal(input.getAttribute('aria-invalid'),'true');assert.equal(h.nav.length,0);
 input.value='  '+'1'.repeat(32)+' ';input.fire('input');form.fire('submit');
 assert.deepEqual(h.nav,['/terminal?token='+'1'.repeat(32)]);
 await h.advance(300000);assert.equal(h.requests.length,0);assert.equal(h.timers.size,0);
});
