import { c, t, p } from './helpers.mjs'
export default [
  c(
    'Proxy and Reflect',
    'Use a proxy to intercept reads and writes without duplicating the backing object. A get trap supplies values, a has trap controls in, and ownKeys affects enumeration. Forward normal operations through Reflect and return a success boolean from write traps.',
    'const view = new Proxy({}, {\n  get(target, key) { return Reflect.get(target, key) ?? 0 }\n})',
    t(
      'withDefault(target,fallback)',
      'Return a live proxy that supplies fallback only for missing keys. Preserve falsy values and normal membership checks.',
      'new Proxy(target,{get:(t,k,r)=>Reflect.has(t,k)?Reflect.get(t,k,r):fallback})',
      ":const t={a:0,b:false},p=@(t,9);const x=[p.a,p.b,p.c,'c' in p];t.c=1;return [...x,p.c]",
    ),
    t(
      'validatedOrder(order)',
      'Proxy writes. Reject unknown item keys with TypeError and noninteger or out-of-range qty (1–20) with RangeError. Forward valid changes.',
      "new Proxy(order,{set(t,k,v){if(k==='item'&&!Object.hasOwn(MENU,v))throw TypeError();if(k==='qty'&&(!Number.isInteger(v)||v<1||v>20))throw RangeError();return Reflect.set(t,k,v)}})",
      ":const a={},p=@(a);p.item='bun maska';p.qty=20;p.note='ok';const errors=[];for(const [k,v] of [['item','x'],['qty',0],['qty','2'],['qty',21]])try{p[k]=v}catch(e){errors.push(e.name)}return [a,errors]",
      "const MENU={'masala chai':40,'cutting chai':25,'bun maska':35,'parle-g':10}",
    ),
    t(
      'hidePrivate(target)',
      'Hide keys starting with _ from reads, in, Object.keys and JSON. Do not change the original.',
      "{const visible=k=>typeof k!=='string'||!k.startsWith('_');return new Proxy(target,{get:(t,k)=>visible(k)?t[k]:undefined,has:(t,k)=>visible(k)&&k in t,ownKeys:t=>Reflect.ownKeys(t).filter(visible)})}",
      ":const a={x:1,_y:2},p=@(a);return [p._y,'_y' in p,'x' in p,Object.keys(p),JSON.stringify(p),a]",
    ),
    t(
      'readOnly(target)',
      'Return a live, deeply read-only proxy. Throw TypeError for assignment, deletion and defineProperty, including on nested arrays.',
      "{const deny=()=>{throw TypeError()};return new Proxy(target,{get(t,k){const v=t[k];return v&&typeof v==='object'?readOnly(v):v},set:deny,deleteProperty:deny,defineProperty:deny})}",
      ":const a={x:[{y:1}]},p=@(a),e=[];for(const f of [()=>p.x[0].y=2,()=>delete p.x[0],()=>p.x.push(2),()=>Object.defineProperty(p,'a',{value:1})])try{f()}catch(err){e.push(err.name)}a.x[0].y=4;return [p.x[0].y,a,e]",
    ),
    t(
      'observe(target,onChange)',
      'Proxy assignments and deletions. After real changes call onChange(key,newValue,oldValue). Compare via Object.is and ignore missing deletions.',
      'new Proxy(target,{set(t,k,v){const old=t[k];const ok=Reflect.set(t,k,v);if(ok&&!Object.is(old,v))onChange(k,v,old);return ok},deleteProperty(t,k){const had=Object.hasOwn(t,k),old=t[k],ok=Reflect.deleteProperty(t,k);if(ok&&had)onChange(k,undefined,old);return ok}})',
      ':const a=[],p=@({},(...v)=>a.push(v));p.x=3;p.x=3;p.x=NaN;p.x=NaN;delete p.x;delete p.x;return a',
    ),
  ),
  c(
    'Bits, colors and flags',
    'A flag occupies one bit. OR enables, AND masks, and XOR flips. Shifts move bits between positions. The low eight bits of an RGB color contain blue, so mask with 255 after moving the desired channel to that position.',
    'const flags = 1 | 4 // 5\nconsole.log(flags & 4) // 4\nconsole.log(flags.toString(2)) // 101',
    t(
      'toBits(n,width)',
      'Return binary padded to width (default 8) without truncating. Add fromBits(bits) converting binary back to a number.',
      "!function toBits(n,width=8){return n.toString(2).padStart(width,'0')}function fromBits(bits){return parseInt(bits,2)}",
      "@(0),@(5,4),@(300,4),fromBits('00101')",
    ),
    t(
      'hexToRgb(hex)',
      'Convert #rrggbb to {r,g,b}. Implement rgbToHex(r,g,b) returning lowercase six-digit hex with #.',
      "!function hexToRgb(hex){const n=parseInt(hex.slice(1),16);return {r:n>>16,g:n>>8&255,b:n&255}}function rgbToHex(r,g,b){return '#'+[r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('')}",
      "@('#ff9933'),@('#0080FF'),rgbToHex(1,2,3),rgbToHex(255,128,0)",
    ),
    t(
      'grant(perms,flag)',
      'Implement grant, revoke and can with (perms,flag). Enable, clear or test for every requested bit, including combined flags.',
      '!const grant=(p,f)=>p|f,revoke=(p,f)=>p&~f,can=(p,f)=>(p&f)===f',
      '@(1,5),revoke(15,9),can(3,1),can(3,5),can(3,0)',
      perm,
    ),
    t(
      'toggle(perms,flag)',
      'Flip flag bits. Also implement listPermissions(perms) returning enabled names in PERMS key order.',
      '!const toggle=(p,f)=>p^f;function listPermissions(p){return Object.keys(PERMS).filter(k=>p&PERMS[k])}',
      '@(1,4),@(5,4),listPermissions(10),listPermissions(5),listPermissions(0)',
      perm,
    ),
    t(
      'isPowerOfTwo(n)',
      'Test positive 32-bit integers for a single set bit using AND. Zero and negatives must fail.',
      'n>0&&(n&(n-1))===0',
      '...[-2,0,1,2,3,12,64,1023,1024].map(@)',
    ),
  ),
  c(
    'Memory and cleanup',
    'A strong reference from a cache, timer or listener can keep an entire order alive. WeakMap helps when a cache entry should disappear with an object. For primitive keys, bound the cache size and explicitly remove old entries.',
    "const handler = event => show(event.detail)\nbus.addEventListener('sale', handler)\n// Later, use the identical function reference\nbus.removeEventListener('sale', handler)",
    t(
      'makeReceiptCache(render)',
      'Return an object with get(order). Render once per object identity and remember even blank results using a WeakMap.',
      '{const m=new WeakMap();return {get(o){if(!m.has(o))m.set(o,render(o));return m.get(o)}}}',
      ":let n=0;const c=@(()=>{n++;return ''}),a=Object.freeze({});return [c.get(a),c.get(a),c.get({}),n]",
    ),
    t(
      'memoizeLimited(fn,max)',
      'Wrap unary fn. Cache at most max results, refreshing recency on hits and evicting the least recently used key.',
      '{const m=new Map();return x=>{const v=m.has(x)?m.get(x):fn(x);m.delete(x);m.set(x,v);if(m.size>max)m.delete(m.keys().next().value);return v}}',
      ':const a=[],f=@(x=>{a.push(x);return x},2);return [[0,2,0,3,0,2].map(f),a]',
    ),
    t(
      'watchOrders(target,onOrder)',
      'Forward order event.detail to onOrder. Return a function removing just this listener.',
      "{const f=e=>onOrder(e.detail);target.addEventListener('order',f);return ()=>target.removeEventListener('order',f)}",
      ":const t=new EventTarget(),a=[],send=()=>t.dispatchEvent(Object.assign(new Event('order'),{detail:7}));const stop=@(t,x=>a.push(x));@(t,x=>a.push(x+1));send();stop();send();return a",
    ),
    t(
      'startPolling(check,ms)',
      'Run check every ms until it returns delivered. Return a stop function that clears the timer early.',
      "{const id=setInterval(()=>{if(check()==='delivered')stop()},ms);function stop(){clearInterval(id)}return stop}",
      ":let f,n=0;const a=[];globalThis.setInterval=(cb,ms)=>{a.push(ms);f=cb;return 1};globalThis.clearInterval=id=>a.push('stop'+id);@(()=>++n===2?'delivered':'pending',30);a.push(n);f();f();@(()=>0,5)();return a",
    ),
    t(
      'makeLastViewed()',
      'Return remember(rider) and get(). Store only a WeakRef to the most recent rider. Return undefined before use or after collection.',
      '{let ref;return {remember(r){ref=new WeakRef(r)},get(){return ref?.deref()}}}',
      ':const a=@(),x={},y={},b=a.get();a.remember(x);const first=a.get();a.remember(y);return [b,first===x,a.get()===y]',
    ),
  ),
]
import { perm } from './helpers.mjs'
