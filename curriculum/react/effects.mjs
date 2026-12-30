import { c, t } from './helpers.mjs'
import { timer, time, load, account, footer } from './shared.mjs'
const dialog =
  "function key(e){if(e.key==='Escape')onClose()}window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)"
const details =
  '<> <h2>{data[0].title}</h2><p>{data[0].language} · {data[0].minutes} min · {data[0].certificate}</p><h3>Showtimes</h3><ul>{data[1].map(s=><li key={s.id}>{s.when} · {s.venueName}</li>)}</ul></>'
const form =
  'function ContactForm({member}){const [v,set]=useState(member.email);return <><label>Email for {member.name}<input value={v} onChange={e=>set(e.target.value)}/></label>{v!==member.email&&<p>Changed, not saved yet</p>}</>}'
export default [
  c(
    'Effects and cleanup',
    'Effects synchronize rendered state with something outside React. Return a cleanup function that reverses setup. Before synchronizing new dependencies React runs the previous cleanup, and it runs again on unmount.',
    'useEffect(() => {\n  const stop = subscribe(id)\n  return () => stop()\n}, [id])',
    t(
      'ShowTitle show',
      'Render the title as h2. Synchronize document.title with “title · Parda” and restore Parda on unmount.',
      "useEffect(()=>{document.title=show.title+' · Parda';return ()=>{document.title='Parda'}},[show.title]);return <h2>{show.title}</h2>",
      "for(const show of shows.slice(0,2)){m({show});see('h2',show.title);eq(document.title,show.title+' · Parda')}clear();eq(document.title,'Parda')",
      'show:shows[1]',
      { required: ['useEffect'] },
    ),
    t(
      'HoldTimer seconds=600',
      'Count down once a second in a paragraph, starting at Seats held for 10:00 by default. At zero replace it with Time is up. Your seats are released. Clean up on expiry or removal.',
      timer +
        "return <p>{n?'Seats held for '+" +
        time +
        ":'Time is up. Your seats are released.'}</p>",
      "const tick=clock();m();see('p','Seats held for 10:00');tick(1000);see('p','Seats held for 9:59');clear();eq(timers.size,0);m({seconds:2});tick(2000);see('p','Time is up. Your seats are released.');eq(timers.size,0)",
      'seconds:65',
    ),
    t(
      'Dialog title,children,onClose',
      'Create an accessible dialog with aria-label and h2 from title, children and Close. Invoke onClose on button click or Escape, removing the window listener on cleanup.',
      'useEffect(()=>{' +
        dialog +
        "},[onClose]);return <div role='dialog' aria-label={title}><h2>{title}</h2>{children}<button onClick={()=>onClose()}>Close</button></div>",
      "const f=spy();m({title:'Booking',children:<p>Ready</p>,onClose:f});see('[role=dialog] h2','Booking');eq(get('[role=dialog]').ariaLabel,'Booking');see('p','Ready');press('x');press('Escape');click('Close');clear();press('Escape');eq(f.calls.length,2)",
      "title:'Confirm seats',children:<p>Seats A1 and A2</p>,onClose:()=>log('Closed')",
    ),
    t(
      'SeatFeed showtimeId',
      'Subscribe via connect(showtimeId,callback). It returns a disconnect function. Keep exactly one subscription and clean it up on ID change or removal. Show Waiting for the feed... then Seats left: N.',
      "const [n,set]=useState(null);useEffect(()=>{set(null);return connect(showtimeId,set)},[showtimeId]);return <p>{n===null?'Waiting for the feed...':'Seats left: '+n}</p>",
      "m({showtimeId:'A'});see('p','Waiting for the feed...');eq(feeds.size,1);sync(()=>[...feeds][0].notify(85));see('p','Seats left: 85');m({showtimeId:'B'});eq([...feeds].map(f=>f.id),['B']);clear();eq(feeds.size,0)",
      "showtimeId:'T0051'",
    ),
  ),
  c(
    'When to skip an effect',
    'Compute totals and filtered lists while rendering. Handle a one-off purchase inside the click handler. A keyed form can reset itself when its member changes. Reserve effects for external systems such as the document title.',
    'const due = seats.length * price\nfunction pay() { onBook({seats, total: due}) }',
    t(
      'FilteredShows shows',
      'Filter directly in render. Provide All, Films, Plays, Comedy and Music toggles with aria-pressed. Show Showing N of M and matching titles in a list.',
      "const [k,set]=useState('all');const a=shows.filter(s=>k==='all'||s.kind===k);return <>{Object.entries({all:'All',film:'Films',play:'Plays',comedy:'Comedy',music:'Music'}).map(([x,v])=><button key={x} aria-pressed={x===k} onClick={()=>set(x)}>{v}</button>)}<p>Showing {a.length} of {shows.length}</p><ul>{a.map(s=><li key={s.id}>{s.title}</li>)}</ul></>",
      "m({shows});see('p','Showing 8 of 8');click('Plays');pressed('Plays',true);lines('li',['The Tiffin Thief','Lal Batti']);m({shows:shows.slice(0,2)});see('p','Showing 0 of 2')",
      'shows',
    ),
    t(
      'Checkout seats,price,onBook',
      'Show Your seats, the comma-separated seats and Pay ₹total. A click sends {seats,total} once and replaces the controls with the booked receipt in Test case.',
      "const [paid,set]=useState(false),total=seats.length*price;return <><h2>Your seats</h2>{paid?<p>Booked: {seats.join(', ')}. ₹{total} paid.</p>:<><p>{seats.join(', ')}</p><button onClick={()=>{onBook({seats,total});set(true)}}>Pay ₹{total}</button></>}</>",
      "const f=spy(),seats=['A','B'];m({seats,price:25,onBook:f});eq(f.calls,[]);click('Pay ₹50');eq(f.calls,[[{seats,total:50}]]);see('p','Booked: A, B. ₹50 paid.');eq(all('button').length,0)",
      "seats:['E7','E8'],price:180,onBook:log",
    ),
    t(
      'MemberEditor members',
      'Show Members and a button per name with aria-pressed. Start with the first member. Reset ContactForm immediately on a member switch without an effect.',
      'const [x,set]=useState(members[0]);return <><h2>Members</h2>{members.map(m=><button key={m.id} aria-pressed={m.id===x.id} onClick={()=>set(m)}>{m.name}</button>)}<ContactForm key={x.id} member={x}/></>',
      "m({members});type('input','changed');see('p','Changed, not saved yet');click(members[1].name);eq(get('input').value,members[1].email);click(members[0].name);eq(get('input').value,members[0].email)",
      'members',
      { setup: form },
    ),
    t(
      'PickSeats seats,price',
      'Render seat toggles, No seats picked or the quantity and total, and a Pay button enabled for 1–4 seats. Use one effect for document.title, setting Parda or ₹total · Parda.',
      "const [a,set]=useState([]),n=a.length,total=n*price;useEffect(()=>{document.title=n?'₹'+total+' · Parda':'Parda';return ()=>{document.title='Parda'}},[n,total]);return <>{seats.map(s=><button key={s} aria-pressed={a.includes(s)} onClick={()=>set(a.includes(s)?a.filter(x=>x!==s):[...a,s])}>{s}</button>)}<p>{n?n+(n===1?' seat: ₹':' seats: ₹')+total:'No seats picked'}</p><button disabled={!n||n>4}>Pay ₹{total}</button></>",
      "m({seats:row.seats,price:20});ok(btn('Pay ₹0').disabled,'No empty payments');click('Q1');see('p','1 seat: ₹20');eq(document.title,'₹20 · Parda');for(const i of [2,3,4,5])click('Q'+i);ok(btn('Pay ₹100').disabled,'Limit is four');see('p','5 seats: ₹100')",
      'seats:row.seats,price:180',
    ),
  ),
  c(
    'Fetching data',
    'Represent loading, success and failure explicitly. Start independent reads together with Promise.all. An effect may return a cleanup function, so call an async helper inside it rather than making the effect itself async. The supplied API simulates requests locally.',
    'useEffect(() => {\n  getShow(id).then(setShow, e => setError(e.message))\n}, [id])',
    t(
      'ShowsPage',
      'Load getShows() once. Show Loading shows... then Shows this week and title · language list items, or the error message in a paragraph with role alert.',
      load(
        'getShows()',
        '',
        'Loading shows...',
        '<><h2>Shows this week</h2><ul>{data.map(s=><li key={s.id}>{s.title} · {s.language}</li>)}</ul></>',
      ),
      "m();see('p','Loading shows...');eq(req(0).name,'getShows');await reply(0,shows.slice(0,2));see('h2','Shows this week');lines('li',['Ghar Wapsi Express · Hindi','Pune 52 · Marathi']);eq(requests.length,1);clear();m();await fail(1,'Offline');see('p[role=alert]','Offline')",
    ),
    t(
      'ShowDetails showId',
      'Load getShow and getShowtimes in parallel for each ID. Show Loading the show... until both resolve. Render title, details, Showtimes and the list as in Test case. Report rejection with role alert.',
      load(
        'Promise.all([getShow(showId),getShowtimes(showId)])',
        'showId',
        'Loading the show...',
        details,
      ),
      "m({showId:'S02'});eq(requests.map(r=>r.name).sort(),['getShow','getShowtimes']);const i=requests.findIndex(r=>r.name==='getShow');await reply(i,shows[1]);see('p','Loading the show...');await reply(1-i,[{id:1,when:'Fri',venueName:'Hill'}]);see('h2','Pune 52');see('p','Marathi · 151 min · UA 13+');see('h3','Showtimes');see('li','Fri · Hill');m({showId:'X'});await fail(2,'Gone');see('[role=alert]','Gone')",
      "showId:'S02'",
    ),
    t(
      'Venues',
      'Show Loading venues... while getVenues runs. List name, area under Our venues. On failure show a role alert and a Retry button which clears the old error and retries.',
      load(
        'getVenues()',
        '',
        'Loading venues...',
        '<><h2>Our venues</h2><ul>{data.map(v=><li key={v.name}>{v.name}, {v.area}</li>)}</ul></>',
        true,
      ),
      "m();eq(req(0).name,'getVenues');await fail(0,'Busy');see('[role=alert]','Busy');click('Retry');await wait();see('p','Loading venues...');await reply(1,[venue]);see('h2','Our venues');see('li','Nilambari Cinema, Kothrud')",
    ),
    t(
      'MyBookings memberId',
      'Call getBookings on each member change. Show Loading your bookings... then Your bookings and a list with id, seats and amount plus fee separated by middle dots. Use role alert for errors.',
      load(
        'getBookings(memberId)',
        'memberId',
        'Loading your bookings...',
        "<><h2>Your bookings</h2><ul>{data.map(b=><li key={b.id}>{b.id} · {b.seats.join(', ')} · ₹{b.amount+b.fee}</li>)}</ul></>",
      ),
      "m({memberId:2});eq(req(0).args,[2]);await reply(0,[{id:'P',seats:['A','B'],amount:12,fee:3}]);see('li','P · A, B · ₹15');m({memberId:3});await wait();see('p','Loading your bookings...');await fail(1,'Error');see('[role=alert]','Error')",
      'memberId:1',
    ),
  ),
  c(
    'Races and cleanup',
    'Requests can finish in a different order from their start order. Keep a flag per effect run and invalidate it during cleanup, or cancel an operation using its AbortSignal. A late response must not replace the current result.',
    'const controller = new AbortController()\nsearchShows(q, {signal:controller.signal})\n// Return this cleanup from the effect\nreturn () => controller.abort()',
    t(
      'ShowDetails showId',
      'Load getShow(showId), displaying Loading show... then the title and tagline. Support errors with Retry. Ignore late successes and failures from previous IDs.',
      load(
        'getShow(showId)',
        'showId',
        'Loading show...',
        '<><h2>{data.title}</h2><p>{data.tagline}</p></>',
        true,
      ),
      "m({showId:'A'});m({showId:'B'});await reply(1,shows[2]);await reply(0,shows[1]);see('h2',shows[2].title);see('p',shows[2].tagline);m({showId:'C'});await fail(2,'Busy');click('Retry');eq(req(3).args[0],'C')",
      "showId:'S14'",
    ),
    t(
      'SearchResults query',
      'Call searchShows(query,{signal}) with a new AbortController per query. Cancel on cleanup. Show Searching..., matching titles, No shows match "zz". for an empty response, or a genuine error message.',
      "const [data,set]=useState(null),[err,fail]=useState('');useEffect(()=>{const c=new AbortController();set(null);fail('');searchShows(query,{signal:c.signal}).then(x=>{if(!c.signal.aborted)set(x)},e=>{if(!c.signal.aborted)fail(e.message)});return ()=>c.abort()},[query]);if(err)return <p>{err}</p>;if(!data)return <p>Searching...</p>;return data.length?<ul>{data.map(s=><li key={s.id}>{s.title}</li>)}</ul>:<p>No shows match \"{query}\".</p>",
      "m({query:'a'});see('p','Searching...');m({query:'zz'});ok(req(0).args[1].signal.aborted,'Abort old query');await reply(1,[]);see('p','No shows match \"zz\".');m({query:'pune'});await reply(2,[shows[1]]);see('li','Pune 52');m({query:'B'});clear();ok(req(3).args[1].signal.aborted,'Abort on removal')",
      "query:'Pune'",
    ),
    t(
      'LiveSeats showtimeId',
      'Call getSeatsLeft immediately and every five seconds. Restart on showtime changes and stop on unmount. Show Checking seats..., N seats left or Sold out.',
      "const [n,set]=useState(null);useEffect(()=>{let active=true;set(null);function load(){getSeatsLeft(showtimeId).then(x=>{if(active)set(x)})}load();const t=setInterval(load,5000);return ()=>{active=false;clearInterval(t)}},[showtimeId]);return <p>{n===null?'Checking seats...':n?n+' seats left':'Sold out'}</p>",
      "const tick=clock();m({showtimeId:'A'});see('p','Checking seats...');await reply(0,8);see('p','8 seats left');tick(4999);eq(requests.length,1);tick(1);await reply(1,0);see('p','Sold out');m({showtimeId:'B'});tick(5000);eq(requests.map(r=>r.args[0]),['A','A','B','B']);clear();eq(timers.size,0)",
      "showtimeId:'T0038'",
    ),
  ),
  c(
    'Refs and the DOM',
    'A ref keeps its value across renders without triggering one. Store interval IDs or DOM nodes in refs. Store anything that should change what a visitor sees in state. React 19 lets a function component receive ref as a prop.',
    'const field = useRef(null)\nuseEffect(() => field.current.focus(), [])\nreturn <input ref={field} />',
    t(
      'SearchBox',
      'Render SearchField with id show-search, label Search shows and placeholder Film, play or artist. Focus it on mount. A slash outside the box prevents default and focuses it. Allow slash inside. Clean up the listener.',
      "const ref=useRef(null);useEffect(()=>{const el=ref.current;el.focus();function key(e){if(e.key==='/'&&document.activeElement!==el){e.preventDefault();el.focus()}}window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)},[]);return <SearchField ref={ref} id='show-search' label='Search shows' placeholder='Film, play or artist'/>",
      "trackFocus();m();const x=get('#show-search');ok(document.activeElement===x,'Focus input');ok(!press('/',x).defaultPrevented,'Allow slash inside');x.blur();ok(press('/').defaultPrevented,'Prevent outside slash');ok(document.activeElement===x,'Refocus');clear();ok(!press('/').defaultPrevented,'Remove listener')",
      '',
      {
        setup:
          "function SearchField({label,...props}){return <label>{label}<input type='search' {...props}/></label>}",
      },
    ),
    t(
      'Stopwatch',
      'Show Time at the counter, a 0:00 paragraph and Start, Stop, Reset. Count seconds, pause and resume. Disable Start when running and Stop when idle. Reset and unmount must clear the timer.',
      'const [n,set]=useState(0),[running,run]=useState(false),id=useRef();function stop(){clearInterval(id.current);run(false)}useEffect(()=>()=>clearInterval(id.current),[]);return <><h2>Time at the counter</h2><p>{' +
        time +
        '}</p><button disabled={running} onClick={()=>{run(true);id.current=setInterval(()=>set(x=>x+1),1000)}}>Start</button><button disabled={!running} onClick={stop}>Stop</button><button onClick={()=>{stop();set(0)}}>Reset</button></>',
      "const tick=clock();m();see('p','0:00');click('Start');ok(btn('Start').disabled,'Disable Start');tick(65000);see('p','1:05');click('Stop');tick(2000);see('p','1:05');click('Start');tick(1000);see('p','1:06');click('Reset');see('p','0:00');click('Start');clear();eq(timers.size,0)",
    ),
    t(
      'SeatRow seats,taken,picked,onPick',
      'Render controlled seat buttons with aria-pressed. Disable taken seats. When picked changes or is set initially, scroll its button into view with block nearest and inline center.',
      "const ref=useRef(null);useEffect(()=>{ref.current?.scrollIntoView({block:'nearest',inline:'center'})},[picked]);return <div className='seats'>{seats.map(s=><button key={s} ref={s===picked?ref:null} aria-pressed={s===picked} disabled={taken.includes(s)} onClick={()=>onPick(s)}>{s}</button>)}</div>",
      "const a=[],f=spy();Element.prototype.scrollIntoView=function(o){a.push([txt(this),o])};for(const picked of ['Q1','Q3'])m({...row,picked,onPick:f});eq(a.map(x=>x[0]),['Q1','Q3']);eq(a[0][1],{block:'nearest',inline:'center'});pressed('Q3',true);click('Q2');click('Q4');eq(f.calls,[['Q4']])",
      "...row,picked:'Q1',onPick:log",
    ),
    t(
      'WaitlistButton waiting',
      'Show N people are waiting. On Join the waitlist increment once and change the button to a disabled You are on the waitlist.',
      "const [joined,set]=useState(false);return <><p>{waiting+Number(joined)} people are waiting</p><button disabled={joined} onClick={()=>set(true)}>{joined?'You are on the waitlist':'Join the waitlist'}</button></>",
      "m({waiting:5});see('p','5 people are waiting');click('Join the waitlist');see('p','6 people are waiting');ok(btn('You are on the waitlist').disabled,'Disable after joining')",
      'waiting:37',
    ),
  ),
  c(
    'Sharing data with context',
    'A component reads the closest matching provider above it. Context supplies the value across intermediate layers. State still belongs to the provider, so a reader and a button in another branch can use the same cart.',
    'const theme = useContext(ThemeContext)\nreturn <main className={theme}>{children}</main>',
    t(
      'AccountMenu',
      'Read MemberContext. When null show Sign in. Otherwise greet the first name with Hi, and add a My tickets link to #tickets.',
      '!export default ' + account,
      "m();btn('Sign in');draw(<MemberContext value={members[0]}><MemberContext value={members[1]}><C/></MemberContext></MemberContext>);see('p','Hi, Dev');see('a','My tickets');eq(get('a').hash,'#tickets')",
      ':draw(<MemberContext value={members[0]}><C/></MemberContext>)',
    ),
    t(
      'CartProvider children,initial=[]',
      'Export CartContext with a default empty cart and no-op dispatch. Default-export CartProvider using the supplied reducer and initial items. Provide {cart,dispatch} to all children.',
      '!export const CartContext=createContext({cart:[],dispatch:()=>{}});export default function CartProvider({children,initial=[]}){const [cart,dispatch]=useReducer(cartReducer,initial);return <CartContext value={{cart,dispatch}}>{children}</CartContext>}',
      "function View(){const {cart,dispatch}=React.useContext(unit.CartContext);return <button onClick={()=>dispatch({type:'add',item:shows[0]})}>{cart[0]?.qty??0}</button>}draw(<View/>);click('0');draw(<C initial={[{...shows[0],qty:2}]}><View/><View/></C>);click('2');lines('button',['3','3'])",
      ":function View(){const {cart,dispatch}=React.useContext(unit.CartContext);return <button onClick={()=>dispatch({type:'add',item:shows[0]})}>Tickets: {cart[0]?.qty??0}</button>}draw(<C><View/></C>)",
      { file: 'CartContext.jsx', setup: reducer, required: ['useReducer'] },
    ),
    t(
      'Basket',
      'Read CartContext. Export BasketCount showing Basket (N) for the sum of quantities. Basket renders Your basket, a list with title, qty × ₹price and Remove dispatching {type:"remove",id}, plus Total: ₹N. For empty carts show Your basket is empty.',
      "!export function BasketCount(){const {cart}=useContext(CartContext);return <p>Basket ({cart.reduce((n,x)=>n+x.qty,0)})</p>}export default function Basket(){const {cart,dispatch}=useContext(CartContext);return <><h2>Your basket</h2>{cart.length?<><ul>{cart.map(x=><li key={x.id}>{x.title} {x.qty} × ₹{x.price}<button onClick={()=>dispatch({type:'remove',id:x.id})}>Remove</button></li>)}</ul><p>Total: ₹{cart.reduce((n,x)=>n+x.qty*x.price,0)}</p></>:<p>Your basket is empty</p>}</>}",
      "const d=spy(),cart=bookings.slice(0,2);draw(<CartContext value={{cart,dispatch:d}}><unit.BasketCount/><C/></CartContext>);lines('p',['Basket (4)','Total: ₹460']);click('Remove');eq(d.calls,[[{type:'remove',id:cart[0].id}]]);draw(<CartContext value={{cart:[]}}><C/></CartContext>);see('p','Your basket is empty')",
      ':draw(<CartContext value={{cart:bookings,dispatch:log}}><unit.BasketCount/><C/></CartContext>)',
      { setup: "import {CartContext} from './parda'" },
    ),
    t(
      'Layout member,children',
      'Wrap the entire page in MemberContext. In the header render Parda as h1, AccountMenu and BasketCount. Place children in main and the supplied contact text in footer.',
      '<MemberContext value={member}><header><h1>Parda</h1><AccountMenu/><BasketCount/></header><main>{children}</main><footer>' +
        footer +
        '</footer></MemberContext>',
      "function Child(){return <span>{React.useContext(MemberContext)?.name}</span>}m({member:members[0],children:<Child/>});see('header h1','Parda');see('header p','Hi, Ira');see('main','Ira Rao');see('footer','" +
        footer +
        "');m({member:null});btn('Sign in')",
      'member:members[0],children:<p>Upcoming shows</p>',
      { setup: account + ';function BasketCount(){return <span>Basket (0)</span>}' },
    ),
  ),
  c(
    'Custom hooks',
    'A custom hook extracts reusable stateful logic. Each call has independent state unless the hook reads shared context. Keep hooks at the top level and include values used by an effect in its dependency list.',
    'function useMember() {\n  return useContext(MemberContext)\n}',
    t(
      'useHoldTimer',
      'Default-export useHoldTimer(seconds). Return {left,expired}. Count down by one each second until zero and release the timer on expiry and unmount.',
      '!export default function useHoldTimer(seconds){' + timer + 'return {left:n,expired:n===0}}',
      "const tick=clock();function View({n}){const v=C(n);return <p>{v.left}-{String(v.expired)}</p>}draw(<><View n={3}/><View n={8}/></>);tick(5000);lines('p',['0-true','3-false']);clear();eq(timers.size,0)",
      ":function View(){const v=C(15);return <p>{v.expired?'Expired':v.left+' seconds left'}</p>}draw(<View/>)",
      { file: 'useHoldTimer.js', start: 'export default function useHoldTimer(seconds){}' },
    ),
    t(
      'useKeyPress',
      'Default-export useKeyPress(key,handler). Forward matching window keydown events to the latest handler. Remove obsolete listeners.',
      "!export default function useKeyPress(key,handler){useEffect(()=>{function onKey(e){if(e.key===key)handler(e)}window.addEventListener('keydown',onKey);return ()=>window.removeEventListener('keydown',onKey)},[key,handler])}",
      "const f=spy(),g=spy();function View({k,h}){C(k,h);return null}draw(<View k='a' h={f}/>);press('a');draw(<View k='b' h={g}/>);press('a');press('b');clear();press('b');eq(f.calls.length,1);eq(g.calls.length,1);eq(g.calls[0][0].key,'b')",
      ":function View(){const [n,set]=React.useState(0);C('Enter',()=>set(n+1));return <button>Focus here and press Enter · {n}</button>}draw(<View/>)",
      { file: 'useKeyPress.js', start: 'export default function useKeyPress(key,handler){}' },
    ),
    t(
      'useFetch',
      'Default-export useFetch(load,deps). Return {data,error,loading,retry} using null for absent data and error. Reload on dependency changes and retry, ignore stale responses and avoid reloading just because load changed identity.',
      '!export default function useFetch(load,deps){const [v,set]=useState({loading:true,data:null,error:null}),[n,bump]=useState(0);useEffect(()=>{let live=true;set({loading:true,data:null,error:null});load().then(data=>{if(live)set({data,loading:false,error:null})},e=>{if(live)set({data:null,error:e.message,loading:false})});return ()=>{live=false}},[...deps,n]);return {...v,retry:()=>bump(x=>x+1)}}',
      "const a=[];let v;function View({id}){v=C(()=>{const d=deferred();a.push(d);return d.promise},[id]);return null}draw(<View id={1}/>);draw(<View id={2}/>);eq(a.length,2);ok(v.loading,'Show loading');a[1].reject(Error('Busy'));await wait();eq(v.error,'Busy');sync(()=>v.retry());a[2].resolve(7);await wait();a[0].resolve(9);await wait();eq([v.data,v.error,v.loading],[7,null,false])",
      ":function View(){const v=C(()=>new Promise(r=>setTimeout(()=>r('Shows loaded'),500)),[]);return <button onClick={v.retry}>{v.loading?'Loading…':v.data+' · Retry'}</button>}draw(<View/>)",
      { file: 'useFetch.js', start: 'export default function useFetch(load,deps){}' },
    ),
    t(
      'useCart',
      'Read the nearest CartContext value {items,add,remove}. Without a provider throw Error with “useCart must be used inside CartProvider”.',
      "!export default function useCart(){const v=useContext(CartContext);if(!v)throw Error('useCart must be used inside CartProvider');return v}",
      "const a=spy(),b=spy();function View(){let v;try{v=C()}catch(e){return <p>{e.message}</p>}return <button onClick={()=>v.add(1)}>{v.items.length}</button>}draw(<View/>);see('p','useCart must be used inside CartProvider');draw(<CartContext value={{items:[1,2],add:a,remove:b}}><View/><View/></CartContext>);lines('button',['2','2']);click('2');eq(a.calls,[[1]])",
      ':function View(){const x=C();return <p>Basket ({x.items.length})</p>}draw(<CartContext value={{items:bookings,add:log,remove:log}}><View/></CartContext>)',
      {
        file: 'useCart.js',
        setup: "import {CartContext} from './parda'",
        start: 'export default function useCart(){}',
      },
    ),
  ),
]
import { reducer } from './shared.mjs'
