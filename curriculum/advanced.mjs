// A deterministic timer queue keeps the boundary checks independent of machine speed.
export const clock = `let now=0,id=0;const timers=new Map(),a=[]
globalThis.setTimeout=(fn,ms)=>{timers.set(++id,{fn,due:now+ms});return id}
globalThis.clearTimeout=id=>timers.delete(id)
function tick(ms){const end=now+ms;while(true){const x=[...timers].sort((a,b)=>a[1].due-b[1].due)[0];if(!x||x[1].due>end)break;now=x[1].due;timers.delete(x[0]);x[1].fn()}now=end}
function log(...args){a.push([now,this?.id,...args])}
`
export const trailing = `!function debounce(fn,wait){
 let timer
 return function(...args){clearTimeout(timer);timer=setTimeout(()=>fn.apply(this,args),wait)}
}`
export const leading = `!function debounce(fn,wait,{leading=false}={}){
 let timer
 function wrapped(...args){
  const run=leading&&timer===undefined
  clearTimeout(timer)
  timer=setTimeout(()=>{timer=undefined;if(!leading)fn.apply(this,args)},wait)
  if(run)fn.apply(this,args)
 }
 wrapped.cancel=()=>{clearTimeout(timer);timer=undefined}
 return wrapped
}`
export const throttle = `!function throttle(fn,wait){
 let busy=false,last
 function end(){
  if(!last){busy=false;return}
  const [ctx,args]=last;last=null
  fn.apply(ctx,args);setTimeout(end,wait)
 }
 return function(...args){
  if(busy){last=[this,args];return}
  busy=true;fn.apply(this,args);setTimeout(end,wait)
 }
}`
export const clone = `!function deepClone(x,seen=new Map()){
 if(!x||typeof x!=='object')return x
 if(seen.has(x))return seen.get(x)
 const y=x instanceof Date?new Date(x):x instanceof Map?new Map():x instanceof Set?new Set():Array.isArray(x)?[]:{}
 seen.set(x,y)
 if(x instanceof Map)for(const [k,v] of x)y.set(k,deepClone(v,seen))
 else if(x instanceof Set)for(const v of x)y.add(deepClone(v,seen))
 else for(const k of Object.keys(x))y[k]=deepClone(x[k],seen)
 return y
}`
export const emitter = `events=new Map()
 on(event,fn){if(!this.events.has(event))this.events.set(event,[]);this.events.get(event).push({fn});return this}
 off(event,fn){const list=this.events.get(event)||[],i=list.findIndex(x=>x.fn===fn);if(i>=0)list.splice(i,1);return this}
 once(event,fn){this.on(event,fn);this.events.get(event).at(-1).once=true;return this}
 emit(event,...args){
 const list=this.events.get(event)||[],copy=[...list]
 for(const x of copy){
 if(x.once){if(x.fired)continue;x.fired=true;const i=list.indexOf(x);if(i>=0)list.splice(i,1)}
 x.fn(...args)
 }
 return copy.length>0
 }`
