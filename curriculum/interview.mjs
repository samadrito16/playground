import { c, t, p } from './helpers.mjs'
export default [
  c(
    'Rebuilding array methods',
    'A polyfill must reproduce the original callback contract. Save the initial length, skip holes and forward the receiver and index. For reduce use arguments.length to tell a missing initial value from an explicit undefined.',
    'const sparse = [1, , 3]\nconsole.log(1 in sparse) // false\nconsole.log(sparse.length) // 3',
    t(
      'myMap(arr,fn,thisArg)',
      'Recreate map without map. Call fn with thisArg, value, index and source. Preserve holes in a new array.',
      '{const a=new Array(arr.length);for(let i=0;i<a.length;i++)if(i in arr)a[i]=fn.call(thisArg,arr[i],i,arr);return a}',
      ":const a=Object.freeze([1,,4]),b=@(a,function(x,i,o){return [this.n,x,i,o===a]},{n:2});return [b,1 in b,@(['1','2','3'],parseInt)]",
    ),
    t(
      'myFilter(arr,fn,thisArg)',
      'Recreate filter without filter. Pass value, index and source with thisArg. Keep original values for truthy results.',
      '{const a=[];for(let i=0,n=arr.length;i<n;i++)if(i in arr&&fn.call(thisArg,arr[i],i,arr))a.push(arr[i]);return a}',
      ":const a=[{}, {}, {}];const b=@(a,function(x,i,o){return o===a&&i===this.n&&'yes'},{n:1});return [b.length,b[0]===a[1],@([0,2,3],x=>x)]",
    ),
    t(
      'myReduce(arr,fn,initial)',
      'Recreate reduce without reduce or reduceRight. Use fn(acc,value,index,arr). Handle explicit undefined. Throw TypeError on empty input without initial.',
      '{let has=arguments.length>=3,acc=initial;for(let i=0,n=arr.length;i<n;i++)if(i in arr){acc=has?fn(acc,arr[i],i,arr):arr[i];has=true}if(!has)throw TypeError();return acc}',
      ':let err;try{@([],()=>1)}catch(e){err=e.name}return [err,@([1,2,3],(a,x)=>a+x),@([5],(a,x)=>[a,x],undefined),@([,2,4],(a,x,i)=>a+x+i,1)]',
    ),
    t(
      'myBind(fn,thisArg,...preset)',
      'Recreate bind without native bind. Lock the receiver and prepend arguments. With new, construct fn and ignore thisArg.',
      '{return function(...args){return new.target?Reflect.construct(fn,[...preset,...args]):fn.apply(thisArg,[...preset,...args])}}',
      ':function A(x,y){this.n=x+y;return this.n}const a={},f=@(A,a,2),v=f.call({},3),b=new f(6);return [v,a.n,b.n,b instanceof A]',
    ),
  ),
  c(
    'Debounce and throttle',
    'Debouncing waits for silence, useful for search input. Throttling limits update frequency during sustained input. Keep timer handles in the wrapper closure and retain the arguments and receiver of the pending call. Each task starts independently.',
    'let timer\nfunction schedule(job) {\n  clearTimeout(timer)\n  timer = setTimeout(job, 250)\n}',
    t(
      'debounce(fn,wait)',
      'Run fn once after wait ms of silence with the last arguments and receiver.',
      trailing,
      ':' +
        clock +
        "const f=@(log,10);f(1);tick(5);f.call({id:3},2,4);tick(9);a.push('before');tick(1);f(5);tick(10);return a",
    ),
    t(
      'debounce(fn,wait,options)',
      'Add leading:true to run only the first call per burst immediately. Reset the quiet period each time. Default to trailing debounce.',
      leading,
      ':' +
        clock +
        'const f=@(log,10,{leading:true});f(1);tick(8);f(2);tick(5);f(3);tick(11);f(4);@(log,5)(8);tick(12);return a',
    ),
    t(
      'throttle(fn,wait)',
      'Run immediately when idle. During a window retain only the latest call. At its end run that call with its receiver and open another window, or go idle.',
      throttle,
      ':' +
        clock +
        'const f=@(log,10);f(1);f(2);tick(4);f.call({id:4},3);tick(6);f(4);tick(25);f(5);return a',
    ),
    t(
      'debounce(fn,wait,options)',
      'Support both debounce modes and add cancel() to discard pending calls and reset the burst. Allow reuse.',
      leading,
      ':' +
        clock +
        'const f=@(log,5),g=@(log,5,{leading:true});f(1);f.cancel();tick(7);g(2);g.cancel();g(3);f(4);tick(6);return a',
    ),
  ),
  c(
    'Deep copies and equality',
    'A graph may contain the same object on multiple paths. Record a copy before visiting its children so a back edge can reuse it. Decide how to handle special types explicitly. Compare keys as well as values when an absent field differs from an undefined field.',
    'const seen = new Map()\nconst copy = {}\nseen.set(original, copy)\n// Now descend into original’s fields.',
    t(
      'deepClone(value)',
      'Recursively copy plain objects and arrays without structuredClone. Preserve functions by reference, undefined keys and NaN.',
      "!function deepClone(x){if(!x||typeof x!=='object')return x;const a=Array.isArray(x)?[]:{};for(const k of Object.keys(x))a[k]=deepClone(x[k]);return a}",
      ":const a={x:[{v:1}],y:undefined,f:()=>1,n:NaN},b=@(a);b.x[0].v=4;return [a.x,b.x,Array.isArray(b.x),b.f===a.f,b.n,'y' in b,@(null)]",
    ),
    t(
      'deepClone(value)',
      'Copy nested Dates, Maps and Sets too. Keep Map keys by identity but copy values and Set members deeply.',
      clone,
      ':const x={a:3},a={d:new Date(5),m:new Map([[x,x]]),s:new Set([x])},b=@(a);return [b.d!==a.d,b.d.getTime(),b.m.get(x),b.m.get(x)!==x,[...b.s][0]!==x,b.s.size]',
    ),
    t(
      'deepClone(value)',
      'Preserve cycles and shared references across objects, arrays, Map values and Set members. Use a lookup of originals to copies.',
      clone,
      ':const x={},a={x,y:x};a.self=a;a.list=[a];a.m=new Map([[1,a]]);a.s=new Set([a]);const b=@(a);return [a!==b,b.x===b.y,b.x!==x,b.self===b,b.list[0]===b,b.m.get(1)===b,b.s.has(b)]',
    ),
    t(
      'deepEqual(a,b)',
      'Compare primitives strictly with NaN equal to NaN. Compare dates by time, arrays by position, and plain objects by exact own key sets and recursive values.',
      "{if(a===b||Number.isNaN(a)&&Number.isNaN(b))return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;if(a instanceof Date||b instanceof Date)return a instanceof Date&&b instanceof Date&&+a===+b;const keys=Reflect.ownKeys(a);return keys.length===Reflect.ownKeys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&deepEqual(a[k],b[k]))}",
      "@(NaN,NaN),@({a:1,b:[2]},{b:[2],a:1}),@([1],[2]),@([],{}),@({x:undefined},{y:undefined}),@(new Date(1),new Date(1)),@(null,undefined),@(1,'1')",
    ),
    t(
      'flatten(obj)',
      'Create a flat object using dotted paths, including array indices. Preserve dates, nullish values, empty objects and empty arrays as leaves.',
      "{const out={};function walk(v,k){if(!v||typeof v!=='object'||v instanceof Date||!Object.keys(v).length)out[k]=v;else for(const x of Object.keys(v))walk(v[x],k+'.'+x)}for(const k of Object.keys(obj))walk(obj[k],k);return out}",
      ':const d=new Date(1),r=@({a:[{b:3},null],c:[],d,e:{},f:undefined});return [r,r.d===d,@({})]',
    ),
  ),
  c(
    'Promise combinators',
    'Normalize each input with Promise.resolve, including plain values. Save results by input index and count completed operations separately. Think about what an empty iterable should do. Implement each function without native combinators.',
    'const inputs = [...items]\ninputs.forEach((x,i) => Promise.resolve(x).then(\n  value => save(i, value), error => fail(i, error)\n))',
    t(
      'promiseAll(items)',
      'Resolve an ordered results array once all inputs fulfill. Reject immediately on any failure. Accept any iterable.',
      'new Promise((resolve,reject)=>{const a=[...items];let left=a.length;if(!left)resolve([]);a.forEach((x,i)=>Promise.resolve(x).then(v=>{a[i]=v;if(!--left)resolve(a)},reject))})',
      'await @(new Set([new Promise(r=>setTimeout(()=>r(4),4)),2])),await @([]),await @([new Promise(()=>{}),Promise.reject(9)]).catch(e=>e)',
    ),
    t(
      'promiseAllSettled(items)',
      'Wait for every item. Return ordered records with status fulfilled and value, or rejected and reason.',
      "new Promise(resolve=>{const a=[...items];let left=a.length;if(!left)resolve([]);a.forEach((x,i)=>Promise.resolve(x).then(value=>({status:'fulfilled',value}),reason=>({status:'rejected',reason})).then(v=>{a[i]=v;if(!--left)resolve(a)}))})",
      'await @([Promise.reject(4),2,Promise.resolve(1)]),await @(new Set())',
    ),
    t(
      'promiseRace(items)',
      'Settle with the first fulfillment or rejection. Stay pending on empty input.',
      'new Promise((resolve,reject)=>{for(const x of items)Promise.resolve(x).then(resolve,reject)})',
      ":let settled=false;@([]).then(()=>settled=true,()=>settled=true);return [await @([new Promise(()=>{}),7]),await @([Promise.reject('x'),5]).catch(e=>e),settled]",
    ),
    t(
      'promiseAny(items)',
      'Resolve the first success. If all fail, reject AggregateError with reasons in input order, including empty input.',
      'new Promise((resolve,reject)=>{const a=[...items];let left=a.length;if(!left)reject(new AggregateError([]));a.forEach((x,i)=>Promise.resolve(x).then(resolve,e=>{a[i]=e;if(!--left)reject(new AggregateError(a))}))})',
      ':const fail=e=>[e.name,e.errors];return [await @([Promise.reject(3),7]),await @([]).catch(fail),await @([Promise.reject(1),Promise.reject(2)]).catch(fail)]',
    ),
  ),
  c(
    'Events, caches and currying',
    'Iterating a snapshot of listeners prevents removals from skipping callbacks. A Map remembers insertion order, so deleting and reinserting moves a key to the back. For reusable partial functions, build a fresh argument array for each branch.',
    "const cache = new Map([['a',1],['b',2]])\nconst oldest = cache.keys().next().value // a",
    cls(
      'EventEmitter',
      'Implement chainable on(event,listener) and emit(event,...args). Invoke listeners in order. Return whether any existed.',
      emitter,
      ":const a=[],e=new @();const chain=e.on('x',(...args)=>a.push(args)).on('x',()=>a.push(2));return [chain===e,e.emit('x',1,3),e.emit('z'),new @().emit('x'),a]",
    ),
    cls(
      'EventEmitter',
      'Implement on, emit and chainable off(event,listener) to remove one registration. Changes during dispatch must not skip listeners.',
      emitter,
      ":const a=[],e=new @(),f=()=>{e.off('x',f);a.push(1)};e.on('x',f).on('x',f).on('x',()=>a.push(2));const same=e.off('x',f)===e;e.emit('x');e.emit('x');return [same,a]",
    ),
    cls(
      'EventEmitter',
      'Implement on, off, emit and chainable once(event,listener). A once listener disappears before it runs and may be removed using the original function.',
      emitter,
      ":const e=new @(),a=[],f=()=>a.push(0);e.once('x',f).off('x',f).once('x',v=>a.push(v)).once('x',()=>a.push(2));return [e.emit('x',1),e.emit('x',3),a]",
    ),
    cls(
      'LRUCache',
      'Accept capacity. get(key) returns the value or -1. put(key,value) inserts or updates. Both refresh recency. Evict the least recently used key on overflow.',
      'm=new Map();constructor(capacity){this.capacity=capacity}get(k){if(!this.m.has(k))return -1;const v=this.m.get(k);this.put(k,v);return v}put(k,v){this.m.delete(k);this.m.set(k,v);if(this.m.size>this.capacity)this.m.delete(this.m.keys().next().value)}',
      ":const c=new @(2),x={};c.put(x,0);c.put('a',1);const a=c.get(x);c.put(3,5);c.put(x,7);return [a,c.get('a'),c.get(3),c.get(x)]",
    ),
    t(
      'curry(fn)',
      'Collect grouped calls until at least fn.length arguments arrive. Forward extras and allow reusable partials. Zero-arity functions run on the first call.',
      '{const f=(...a)=>a.length>=fn.length?fn(...a):(...b)=>f(...a,...b);return f}',
      ':const f=@((x,y,z,...a)=>[x,y,z,...a]),g=f(1);return [g(2)(3),g(3,4),f(1,2)(3,4),@(()=>7)()]',
    ),
  ),
  c(
    'Predict the output',
    'Trace each snippet before you run it. Mark the current receiver, each variable binding, and the point where each queued callback is added. Separate immediate output, microtasks and timers. Keep types intact when recording your answer.',
    'const trace = []\nPromise.resolve().then(() => trace.push(2))\ntrace.push(1) // eventually [1, 2]',
    predict(
      'hoisting',
      'log(x)\nvar x = 7\nlog(f())\nfunction f(){return x}\ntry { log(y); let y } catch(e){ log(e.name) }',
      "[undefined,7,'ReferenceError']",
    ),
    predict(
      'loops',
      "for(var i=0;i<3;i++)setTimeout(()=>log(i),0)\nfor(let j=0;j<3;j++)setTimeout(()=>log(j),0)\nlog('start')",
      "['start',3,3,3,0,1,2]",
    ),
    predict(
      'thisKeyword',
      'const a={x:1,f(){return this?.x}}\nconst g=a.f\nlog(a.f());log(g());log(g.call({x:3}))\nlog(g.bind(a).call({x:4}));log(({x:5,g}).g())',
      '[1,undefined,3,1,5]',
    ),
    predict(
      'coercion',
      "log('2'+3); log('2'-3); log([]==false)\nlog(null==0); log(Number('tea')); log(true+true)",
      "['23',-1,true,false,NaN,2]",
    ),
    predict(
      'eventLoop',
      'log(1); setTimeout(()=>log(2),0)\nPromise.resolve().then(()=>log(3)).then(()=>log(4))\nqueueMicrotask(()=>log(5));log(6)',
      '[1,6,3,5,4,2]',
    ),
    predict(
      'promises',
      "new Promise(r=>{log('a');r(2);r(3)})\n.then(x=>{log(x);throw 'b'})\n.catch(e=>log(e)).then(()=>log(4))\nlog('c')",
      "['a','c',2,'b',4]",
    ),
  ),
]
import { predict, cls } from './helpers.mjs'
import { clock, leading, trailing, throttle, clone, emitter } from './advanced.mjs'
