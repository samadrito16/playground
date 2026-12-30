import { c, t } from './helpers.mjs'
import { timer, time, load, seat, footer, bookFields, bookingInputs } from './shared.mjs'
import { router, pages, showPageTest, fill, routeBook, seatSlot } from './routes.mjs'
const find =
  "import {track} from './parda';function findShowtimes(times,{day,sort}){track('find');return times.filter(t=>t.day.startsWith(day)).sort((a,b)=>sort==='price'?a.from-b.from:a.time.localeCompare(b.time))}"
const grid =
  "import {shows,track} from './parda';const ShowCard=memo(({show,labels})=>{track(show.id);return <article><h3>{show.title}</h3><button>{labels.book}</button><button>{labels.interested}</button></article>})"
const previewRouter = ':draw(<MemoryRouter><C/></MemoryRouter>)'
const card =
  '<article><h2>{s.title}</h2><p>{s.tagline}</p><p>{s.language}, {s.minutes} min, {s.certificate}</p></article>'
const mapSeat = seat.replace('return <button', 'track(seat.id);return <button')
const basics = [
  c(
    'Rendering performance',
    'memo compares a component’s props by identity. Creating a new object or callback each render breaks the comparison. Use useCallback for stable handlers and useMemo for expensive calculations, with every relevant dependency included.',
    'const sorted = useMemo(() => sortShows(shows,day), [shows,day])',
    t(
      'Seat seat,picked,onPick',
      'Default-export a memoized Seat. Display seat.id on a button disabled when taken. Set aria-pressed and forward the ID to onPick.',
      '!' + seat + ';export default Seat',
      "const f=spy(),seat={id:'G3',taken:false};m({seat,picked:false,onPick:f});ok(C.$$typeof===Symbol.for('react.memo'),'Memoize Seat');click('G3');eq(f.calls,[['G3']]);m({seat,picked:true,onPick:f});pressed('G3',true);m({seat:{...seat,taken:true},picked:false,onPick:f});ok(btn('G3').disabled,'Disable taken seats')",
      'seat:rows[0].seats[0],picked:false,onPick:log',
    ),
    t(
      'SeatMap rows',
      'Render the row letter and one supplied Seat per seat. Toggle IDs in pick order using a stable onPick so other seats skip rendering. Show Pick your seats or Your seats: A1, B2.',
      "const [a,set]=useState([]);const pick=useCallback(id=>set(x=>x.includes(id)?x.filter(k=>k!==id):[...x,id]),[]);return <>{rows.map(r=><div key={r.row}>{r.row}{r.seats.map(s=><Seat key={s.id} seat={s} picked={a.includes(s.id)} onPick={pick}/>)}</div>)}<p>{a.length?'Your seats: '+a.join(', '):'Pick your seats'}</p></>",
      "m({rows});see('p','Pick your seats');click('A1');click('B2');see('p','Your seats: A1, B2');eq(counters.A1,2,'Only rerender changed seats');eq(counters.B1,1);click('A1');see('p','Your seats: B2')",
      'rows',
      { setup: "import {track} from './parda';" + mapSeat },
    ),
    t(
      'ShowtimeFinder showtimes',
      'Render Fri through Thu, By time and By price buttons with aria-pressed. Start on Fri sorted by time. Memoize findShowtimes(showtimes,{day,sort}) independently of the − and + ticket count (2 initially, 1–6). List label, title, venue and quantity times from.',
      "const [day,d]=useState('Fri'),[sort,s]=useState('time'),[n,set]=useState(2);const a=useMemo(()=>findShowtimes(showtimes,{day,sort}),[showtimes,day,sort]);return <>{['Fri','Sat','Sun','Mon','Tue','Wed','Thu'].map(x=><button key={x} aria-pressed={x===day} onClick={()=>d(x)}>{x}</button>)}{['time','price'].map(x=><button key={x} aria-pressed={sort===x} onClick={()=>s(x)}>By {x}</button>)}<div><button disabled={n===1} onClick={()=>set(n-1)}>−</button><p>{n} tickets</p><button disabled={n===6} onClick={()=>set(n+1)}>+</button></div><ul>{a.map(x=><li key={x.id}>{x.label} {x.title} {x.venue} {n} tickets from ₹{n*x.from}</li>)}</ul></>",
      "m({showtimes:times});pressed('Fri',true);click('+');see('p','3 tickets');eq(counters.find,1,'Reuse the sorted list');click('By price');click('Sat');eq(counters.find,3);ok(txt('li').includes('3 tickets from ₹750'),'Update total')",
      'showtimes:times',
      { setup: find, required: ['useMemo'] },
    ),
    t(
      'ShowGrid',
      'Search supplied shows by title, ignoring case. Label the search field Search shows. Show N shows and a ShowCard per result. Keep labels {book,interested} stable for unchanged cards.',
      "const [q,set]=useState('');const labels=useMemo(()=>({book:'Book',interested:'Interested'}),[]);const a=shows.filter(s=>s.title.toLowerCase().includes(q.toLowerCase()));return <><label>Search shows<input type='search' value={q} onChange={e=>set(e.target.value)}/></label><p>{a.length} shows</p>{a.map(s=><ShowCard key={s.id} show={s} labels={labels}/>)}</>",
      "m();see('p','8 shows');type('input','PUNE');lines('h3',['Pune 52']);eq(counters.S02,1,'Preserve card props');lines('button',['Book','Interested'])",
      '',
      { setup: grid },
    ),
  ),
  c(
    'Routing',
    'A router maps addresses to elements. A parent layout remains mounted while its Outlet switches between child routes. Link updates history inside the app. After a successful booking, replace the checkout entry so Back does not reopen the same payment step.',
    "const { id } = useParams()\nconst navigate = useNavigate()\nnavigate('/tickets/' + id, { replace: true })",
    t(
      'SiteRoutes',
      'Inside the supplied MemoryRouter use a common Layout route. Map /, /shows/:id, /bookings/:id and /help to ShowList, ShowPage, Ticket and Help. Catch unknown paths with NotFound.',
      "<Routes><Route element={<Layout/>}><Route index element={<ShowList/>}/><Route path='shows/:id' element={<ShowPage/>}/><Route path='bookings/:id' element={<Ticket/>}/><Route path='help' element={<Help/>}/><Route path='*' element={<NotFound/>}/></Route></Routes>",
      router +
        ";for(const [path,value] of [['/','Pune 52'],['/shows/S01','Show S01'],['/bookings/P4','Ticket P4'],['/help','Help'],['/oops','Not found']]){clear();openAt(path);get('header');ok(txt().includes(value),path)}",
      previewRouter,
      { setup: pages },
    ),
    t(
      'Layout',
      'Create a page with a Parda header, the opening tagline, Shows and Help links, a main route outlet and the contact footer. Header identity must survive navigation.',
      "<div className='page'><header><h1>Parda</h1><p>Tickets for Pune's own cinemas and stages</p><nav><Link to='/'>Shows</Link><Link to='/help'>Help</Link></nav></header><main><Outlet/></main><footer>" +
        footer +
        '</footer></div>',
      "draw(<MemoryRouter><Routes><Route element={<C/>}><Route index element={<p>List</p>}/><Route path='help' element={<p>Help page</p>}/></Route></Routes></MemoryRouter>);const h=get('header');see('main','List');lines('nav a',['Shows','Help']);click(all('a')[1]);await wait(40);see('main','Help page');ok(h===get('header'),'Keep the header mounted');see('footer','" +
        footer +
        "')",
      ":draw(<MemoryRouter><Routes><Route element={<C/>}><Route index element={<p>Now showing</p>}/><Route path='help' element={<p>Contact Parda</p>}/></Route></Routes></MemoryRouter>)",
    ),
    t(
      'ShowPage',
      'Read id from /shows/:id. Display title, tagline, language, minutes, certificate, next day, time, venue and area from shows. Render BookButton with next.id and count 2. Include All shows to /. Handle missing IDs as in Test case.',
      "const {id}=useParams(),s=shows.find(x=>x.id===id);return <article>{s?<><h2>{s.title}</h2><p>{s.tagline}</p><p>{s.language}, {s.minutes} min, {s.certificate}</p><p>Next show: {s.next.day}, {s.next.time} at {s.next.venue}, {s.next.area}</p><BookButton showtimeId={s.next.id} count={2}/></>:<><h2>Show not found</h2><p>There is no show {id} on Parda.</p></>}<Link to='/'>All shows</Link></article>",
      showPageTest +
        ";page('S02');see('h2','Pune 52');lines('p',[shows[1].tagline,'Marathi, 151 min, UA 13+','Next show: Fri 6 Nov, 11:45 am at Nilambari Cinema, Kothrud']);see('button','T0002 · 2');clear();page('S99');see('h2','Show not found');see('p','There is no show S99 on Parda.');see('a','All shows')",
      ':' + showPageTest + ";page('S02')",
      {
        setup:
          "import {shows} from './parda';function BookButton({showtimeId,count}){return <button>{showtimeId} · {count}</button>}",
      },
    ),
    t(
      'BookButton showtimeId,count',
      'Call quickBook({showtime:showtimeId,count}) on Book N seats. Disable and show Booking... while pending. On failure show a role alert and allow retry. Replace the current history entry with /bookings/:id on success.',
      "const go=useNavigate(),[busy,b]=useState(false),[error,set]=useState('');async function book(){b(true);set('');try{const x=await quickBook({showtime:showtimeId,count});go('/bookings/'+x.id,{replace:true})}catch(e){set(e.message);b(false)}}return <><button disabled={busy} onClick={book}>{busy?'Booking...':'Book '+count+' seats'}</button>{error&&<p role='alert'>{error}</p>}</>",
      routeBook +
        "click('Book 2 seats');ok(btn('Booking...').disabled,'Disable during booking');eq(req(0).args,[{showtime:'T2',count:2}]);await fail(0,'Busy');see('[role=alert]','Busy');click('Book 2 seats');await reply(1,{id:'P1'});see('h2','Ticket');click('Back');await wait(50);see('h2','Home')",
      ':' + routeBook,
    ),
    t(
      'ShowList',
      'Render Now showing in Pune and six shows. Each keyed li has an h3 title link to /shows/:id, language and kind, then From ₹priceFrom. Navigate within the router.',
      "<><h2>Now showing in Pune</h2><ul>{shows.slice(0,6).map(s=><li key={s.id}><h3><Link to={'/shows/'+s.id}>{s.title}</Link></h3><p>{s.language} {s.kind}</p><p>From ₹{s.priceFrom}</p></li>)}</ul></>",
      "function Id(){return <p>{useParams().id}</p>}draw(<MemoryRouter><Routes><Route path='/' element={<C/>}/><Route path='/shows/:id' element={<Id/>}/></Routes></MemoryRouter>);eq(all('li h3 a').length,6);click(all('a')[1]);await wait(50);see('p','S02')",
      ":draw(<MemoryRouter><Routes><Route path='/' element={<C/>}/><Route path='/shows/:id' element={<Link to='/'>Back to shows</Link>}/></Routes></MemoryRouter>)",
      { setup: "import {shows} from './parda'" },
    ),
  ),
  c(
    'React 19 forms and actions',
    'Pass a form action to useActionState. Its first argument is the previous result and its second is FormData. The returned pending flag tracks the request. A descendant submit button can read useFormStatus. Optimistic state previews an update while an action is running.',
    'const [result, action, pending] = useActionState(save, null)\nreturn <form action={action}><button disabled={pending}>Save</button></form>',
    t(
      'BookForm showtime,seats',
      'Implement Your details using useActionState. Collect controlled Name and Phone, validate as in Test case and call bookSeats({showtime:showtime.id,seats,name,phone}). Keep fields on errors, use role alert, disable while Booking... and show role status with the booking ID on success.',
      bookingInputs +
        "const [v,action,pending]=useActionState(async(_,fd)=>{const name=fd.get('name').trim(),phone=fd.get('phone');if(!name)return {error:'Please enter your name.'};if(!/^[0-9]{10}$/.test(phone))return {error:'Please enter a 10-digit phone number.'};try{return await bookSeats({showtime:showtime.id,seats,name,phone})}catch(e){return {error:e.message}}},{});if(v.id)return <p role='status'>Booked! Your booking number is {v.id}.</p>;return <form action={action}><h2>Your details</h2>" +
        bookFields +
        "{v.error&&<p role='alert'>{v.error}</p>}</form>",
      "m({showtime:{id:'A'},seats:['E1','E2']});submit();await wait(40);see('[role=alert]','Please enter your name.');type('[name=name]','Ira');submit();await wait(40);see('[role=alert]','Please enter a 10-digit phone number.');" +
        fill +
        "ok(btn('Booking...').disabled,'Disable during submit');eq(req(0).args[0],{showtime:'A',seats:['E1','E2'],name:'Ira',phone:'1234567890'});await fail(0,'Busy');see('[role=alert]','Busy');eq(get('[name=name]').value,'Ira');submit();await reply(1,{id:'PB1'});see('[role=status]','Booked! Your booking number is PB1.')",
      "showtime:times[0],seats:['D11','D12']",
      { required: ['useActionState'] },
    ),
    t(
      'SubmitButton children,pendingText',
      'Read useFormStatus inside this button. Show children while idle. Disable and show pendingText when the surrounding action runs.',
      "const {pending}=useFormStatus();return <button type='submit' disabled={pending}>{pending?pendingText:children}</button>",
      "const d=deferred();draw(<form action={()=>d.promise}><C pendingText='Saving...'>Save</C></form>);click('Save');await wait();ok(btn('Saving...').disabled,'Disable while saving');d.resolve();await wait(40);ok(!btn('Save').disabled,'Restore button')",
      ":draw(<form action={()=>wait(1000)}><C pendingText='Saving...'>Save</C></form>)",
      { required: ['useFormStatus'] },
    ),
    t(
      'Interested showId,count',
      'Use useOptimistic in an action for the Interested (N) button. Increment immediately, then adopt the count from markInterested(showId). Roll back and display the error with role alert if rejected.',
      "const [n,set]=useState(count),[optimistic,bump]=useOptimistic(n),[err,fail]=useState('');function save(){startTransition(async()=>{bump(n+1);fail('');try{set(await markInterested(showId))}catch(e){fail(e.message)}})}return <><button onClick={save}>Interested ({optimistic})</button>{err&&<p role='alert'>{err}</p>}</>",
      "m({showId:'S02',count:12});click('Interested (12)');await wait();btn('Interested (13)');eq(req(0).args,['S02']);await fail(0,'Failed');see('[role=alert]','Failed');click('Interested (12)');await reply(1,16);btn('Interested (16)')",
      "showId:'S02',count:412",
      { required: ['useOptimistic'] },
    ),
    t(
      'PromoForm',
      'Submit a Promo code field named code through useActionState and applyPromo(code). Show Apply or disabled Checking... and only the last error (alert) or discount (status). Try DIWALI20.',
      "const [v,action,pending]=useActionState(async(_,fd)=>{try{return await applyPromo(fd.get('code'))}catch(e){return {error:e.message}}},{});return <form action={action}><label>Promo code<input name='code'/></label><button disabled={pending}>{pending?'Checking...':'Apply'}</button>{v.error?<p role='alert'>{v.error}</p>:v.code&&<p role='status'>{v.code}: ₹{v.off} off</p>}</form>",
      "m();type('input','BAD');click('Apply');await wait();ok(btn('Checking...').disabled,'Disable while checking');await fail(0,'Invalid');see('[role=alert]','Invalid');type('input','GOOD');click('Apply');await reply(1,{code:'GOOD',off:40});see('[role=status]','GOOD: ₹40 off');eq(all('[role=alert]').length,0)",
      '',
      { required: ['useActionState'] },
    ),
  ),
  c(
    'Error boundaries and Suspense',
    'A boundary can recover from errors thrown while rendering descendants. Catch errors in event handlers locally. Suspense handles an unresolved resource by rendering its fallback. Declare lazy components outside the render so their identity stays stable.',
    'const Chart = lazy(loadChart)\nreturn <Suspense fallback={<p>Loading…</p>}><Chart/></Suspense>',
    t(
      'ErrorBoundary children,onError',
      'Write a class boundary. On render failure call optional onError(error) once and show a role alert with heading Something went wrong, message and Try again. Reset on retry.',
      "!export default class ErrorBoundary extends Component{state={error:null};static getDerivedStateFromError(error){return {error}}componentDidCatch(e){this.props.onError?.(e)}render(){return this.state.error?<div role='alert'><h2>Something went wrong</h2><p>{this.state.error.message}</p><button onClick={()=>this.setState({error:null})}>Try again</button></div>:this.props.children}}",
      "let bad=true;const f=spy();function Child(){if(bad)throw Error('Broken');return <p>OK</p>}m({children:<Child/>,onError:f});see('[role=alert] h2','Something went wrong');see('p','Broken');eq(f.calls.length,1);bad=false;click('Try again');see('p','OK')",
      ":function Broken(){throw Error('Map is unavailable')}m({children:<Broken/>})",
      { start: 'export default class ErrorBoundary extends Component {render(){return null}}' },
    ),
    t(
      'SeatsPanel',
      'Load the supplied loadSeatMap module with lazy only after Show seat map is clicked. Use Suspense with Loading the seat map... until it resolves.',
      '!const SeatMap=lazy(loadSeatMap);export default function SeatsPanel(){const [on,set]=useState(false);return on?<Suspense fallback={<p>Loading the seat map...</p>}><SeatMap/></Suspense>:<button onClick={()=>set(true)}>Show seat map</button>}',
      "m();click('Show seat map');see('p','Loading the seat map...');await wait(850);see('h2','Seat map')",
      '',
      { setup: seatSlot, required: ['lazy', 'Suspense'] },
    ),
    t(
      'ShowDetails showPromise',
      'Use React use inside Suspense. While pending show Loading the show... then an article with title, tagline and language, minutes, certificate. Respond to a new promise.',
      '!function Card({showPromise}){const s=use(showPromise);return ' +
        card +
        '}export default function ShowDetails(props){return <Suspense fallback={<p>Loading the show...</p>}><Card {...props}/></Suspense>}',
      "const d=deferred();m({showPromise:d.promise});see('p','Loading the show...');d.resolve(shows[2]);await wait(480);see('article h2',shows[2].title);lines('article p',[shows[2].tagline,'English, 95 min, U']);m({showPromise:Promise.resolve(shows[1])});await wait(490);see('h2','Pune 52')",
      'showPromise:wait(750).then(()=>shows[2])',
      { required: ['Suspense'] },
    ),
    t(
      'PayButton hold,total,onPay',
      'Pay ₹total must call checkHold(hold) inside the click handler. Catch errors in a role alert. On success call onPay with the seats and clear old errors.',
      "const [error,set]=useState('');return <><button onClick={()=>{try{checkHold(hold);set('');onPay(hold.seats)}catch(e){set(e.message)}}}>Pay ₹{total}</button>{error&&<p role='alert'>{error}</p>}</>",
      "const onPay=spy(),seats=['A','B'];m({hold:{seats,expired:true},total:50,onPay});click('Pay ₹50');see('[role=alert]','Your hold on A, B ran out. Pick your seats again.');eq(onPay.calls,[]);m({hold:{seats,expired:false},total:50,onPay});click('Pay ₹50');eq(onPay.calls,[[seats]]);eq(all('[role=alert]').length,0)",
      "hold:{seats:['E4','E5'],expired:true},total:740,onPay:log",
      {
        setup:
          "function checkHold(h){if(h.expired)throw Error('Your hold on '+h.seats.join(', ')+' ran out. Pick your seats again.')}",
      },
    ),
  ),
]
import { cart, list, checkout, routeProps, flow, support } from './capstone.mjs'
const readShow = load(
  'Promise.all([getShow(id),getShowtimes(id)])',
  'id',
  'Loading the show...',
  list,
  true,
)
const hold =
  timer +
  "const sent=useRef(false);useEffect(()=>{if(n===0&&!sent.current){sent.current=true;onExpire()}},[n,onExpire]);return <p>{n?'Seats held for '+" +
  time +
  ":'Your hold has run out.'}</p>"
const pagesCode =
  "import {getShow,getShowtimes,bookSeats} from './api';import {Link,Outlet,useParams,useNavigate} from 'react-router-dom';import {createContext,useContext,useRef,useEffect,useReducer,useState,useActionState} from 'react';" +
  support(readShow, hold) +
  ';export {CartProvider,Layout,ShowPage,ShowList,SeatsPage,Checkout,Ticket,NotFound}'
const cartProbe =
  "function Demo(){const x=unit.useCart();return <><button onClick={()=>x.toggle('T','E1')}>Toggle</button><p>{x.seats.join(',')}</p><button onClick={x.clear}>Clear</button></>}draw(<C><Demo/></C>)"
const app = t(
  'AppRoutes',
  'Wire the supplied pages under one Layout in the existing MemoryRouter. Use /, /shows/:id, /seats/:showtimeId, /checkout/:showtimeId, /tickets/:id and a catch-all. Keep a single CartProvider mounted across all routes. Try the entire booking flow in Preview.',
  flow,
  "draw(<MemoryRouter initialEntries={['/seats/T0038']}><C/></MemoryRouter>);click('E4');click('E5');click(all('a').find(e=>txt(e)==='Checkout'));await wait(50);see('main p','Seats: E4, E5');" +
    fill +
    "eq(req(0).args[0].seats,['E4','E5']);await reply(0,{id:'PX'});await wait(50);see('main h2','Ticket PX');ok(txt('header').includes('Basket (0)'),'Clear the basket')",
  previewRouter,
  {
    setup:
      "import {CartProvider,Layout,ShowPage,ShowList,SeatsPage,Checkout,Ticket,NotFound} from './pages'",
  },
)
app.modules = { 'pages.jsx': pagesCode }
export default [
  ...basics,
  c(
    'Capstone · Parda bookings',
    'A visitor starts at a show, chooses seats and sends a booking. Keep the cart above the pages so navigation preserves it. Local API calls simulate booking and return a ticket ID. The final task brings all the pages together in one preview.',
    "const { seats, toggle } = useCart()\nreturn <button onClick={()=>toggle(id, 'E4')}>E4</button>",
    t(
      'CartProvider children',
      'Export cartReducer({showtime,seats},action) and useCart. A toggle action carries showtime and seat. Toggle in order up to six, resetting for a different showtime. clear restores null and []. Throw for unknown actions. Provide {showtime,seats,toggle(showtime,seat),clear()} via useReducer. Reject use outside the provider.',
      '!' + cart,
      "const r=unit.cartReducer;let x={showtime:null,seats:[]};for(let i=0;i<7;i++)x=r(Object.freeze(x),{type:'toggle',showtime:'A',seat:'E'+i});eq(x.seats.length,6);x=r(x,{type:'toggle',showtime:'B',seat:'D'});eq(x,{showtime:'B',seats:['D']});eq(r(x,{type:'clear'}),{showtime:null,seats:[]});let msg;try{r(x,{type:'pay'})}catch(e){msg=e.message}eq(msg,'Unknown action: pay');function Outside(){try{unit.useCart()}catch(e){return <p>{e.message}</p>}return null}draw(<Outside/>);see('p','useCart must be used inside CartProvider');" +
        cartProbe +
        ";click('Toggle');see('p','E1');click('Clear');see('p','')",
      ':' + cartProbe,
      { file: 'CartContext.jsx', required: ['useReducer'] },
    ),
    t(
      'ShowPage',
      'Fetch getShow(id) and getShowtimes(id) in parallel from /shows/:id. Show Loading the show..., a role alert and Retry on errors, or title, tagline and list of day, time at venue. Link to /seats/:id except when sold out, then append : sold out. Discard obsolete results.',
      'const {id}=useParams();' + readShow,
      showPageTest +
        ";page('S14');see('p','Loading the show...');eq(requests.length,2);await fail(0,'Busy');see('[role=alert]','Busy');click('Retry');const i=requests.findIndex((r,i)=>i>=2&&r.name==='getShow');await reply(i,shows[2]);await reply(i===2?3:2,times.slice(6,8));see('h2',shows[2].title);see('li a','Sat 7 Nov, 4:00 pm at Rangdeep Studio Theatre');eq(get('a').getAttribute('href'),'/seats/T0038');eq(all('li a').length,1);ok(txt(all('li')[1]).endsWith(': sold out'),'Label sold out')",
      ':' + showPageTest + ";page('S14')",
    ),
    t(
      'HoldTimer seconds,onExpire',
      'Display Seats held for M:SS and count down each second. At zero show Your hold has run out. Call onExpire exactly once. Stop the timer on removal or expiry.',
      hold,
      "const tick=clock(),f=spy();m({seconds:3,onExpire:f});see('p','Seats held for 0:03');tick(3000);see('p','Your hold has run out.');tick(5000);eq(f.calls.length,1);clear();eq(timers.size,0)",
      "seconds:15,onExpire:()=>log('Expired')",
    ),
    t(
      'Checkout',
      'Read showtimeId from the route and seats from useCart. For an empty or mismatched cart, show Your basket is empty. and a Pick seats link. Otherwise use useActionState to submit Name and Phone with seats and showtime to bookSeats. Disable Booking... while pending. Keep fields on failure, display an alert. On success clear and replace the page with /tickets/:id.',
      checkout,
      '' +
        routeProps +
        ";see('p','Seats: E4, E5');" +
        fill +
        "ok(btn('Booking...').disabled,'Disable submit');eq(req(0).args[0],{showtime:'T0038',seats:['E4','E5'],name:'Ira',phone:'1234567890'});await fail(0,'Lost seat');see('[role=alert]','Lost seat');eq(get('[name=name]').value,'Ira');submit();await wait();await reply(1,{id:'B1'});await wait(50);see('h2','Ticket');eq(window.cleared,true)",
      ':' + routeProps,
      {
        setup:
          "function useCart(){return {showtime:'T0038',seats:['E4','E5'],clear(){window.cleared=true}}}",
        required: ['useActionState'],
      },
    ),
    app,
  ),
  c(
    'React interview challenges',
    'Combine effects, events and component identity under pressure. Compare a slow request with a newer one, navigate tabs with just the keyboard, or remove the first row while another has an unsaved note. Test the behavior observed by the person using the app.',
    'const id = useId()\nreturn <label htmlFor={id}>Your rating</label>',
    t(
      'DebouncedSearch',
      'Export useDebounce(value,ms), returning the initial value immediately, then only values stable for ms. Control a Search shows field. After 300 ms of quiet call searchShows once for nonblank text. Show Searching... then a title list. Clear and ignore stale results.',
      "!export function useDebounce(value,ms){const [v,set]=useState(value);useEffect(()=>{const t=setTimeout(()=>set(value),ms);return ()=>clearTimeout(t)},[value,ms]);return v}export default function DebouncedSearch(){const [q,set]=useState(''),value=useDebounce(q,300),[a,save]=useState([]);useEffect(()=>{if(!value.trim()||value!==q){save([]);return}let live=true;save(null);searchShows(value).then(x=>{if(live)save(x)});return ()=>{live=false}},[q,value]);return <><label>Search shows<input type='search' value={q} onChange={e=>set(e.target.value)}/></label>{a?<ul>{a.map(x=><li key={x.id}>{x.title}</li>)}</ul>:<p>Searching...</p>}</>}",
      "const tick=clock();m();type('input','p');tick(100);type('input','pu');tick(299);eq(requests.length,0);tick(1);eq(req(0).args,['pu']);type('input','pune');tick(300);await reply(1,[shows[1]]);await reply(0,[]);see('li','Pune 52');type('input',' ');tick(500);eq(requests.length,2);ok(typeof unit.useDebounce==='function','Export the hook')",
    ),
    t(
      'Tabs tabs',
      'Build a Show details tablist with a button per label and one tabpanel. Use useId, aria-controls, aria-labelledby, aria-selected and roving tabIndex. Start on the first tab. Support clicks, wrapping arrow keys, Home and End with focus movement.',
      "const id=useId(),[i,set]=useState(0),refs=useRef([]);function key(e){const n=tabs.length,j={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];if(j!==undefined){e.preventDefault();set(j);refs.current[j].focus()}}return <><div role='tablist' aria-label='Show details'>{tabs.map((t,k)=><button role='tab' key={t.id} id={id+k} aria-controls={id} aria-selected={i===k} tabIndex={i===k?0:-1} ref={el=>{refs.current[k]=el}} onClick={()=>set(k)} onKeyDown={key}>{t.label}</button>)}</div><div id={id} role='tabpanel' aria-labelledby={id+i}>{tabs[i].content}</div></>",
      "trackFocus();draw(<><C tabs={tabs}/><C tabs={tabs}/></>);eq(new Set(all('[role=tab]').map(x=>x.id)).size,6);clear();m({tabs});eq(get('[role=tablist]').ariaLabel,'Show details');click('Cast');const a=all('[role=tab]');for(const [key,i,j] of [['End',1,2],['ArrowRight',2,0],['ArrowLeft',0,2],['Home',2,0]]){press(key,a[i]);ok(document.activeElement===a[j],'Move focus');eq(a[j].tabIndex,0);eq(a[j].getAttribute('aria-selected'),'true');const panel=get('[role=tabpanel]');eq(panel.getAttribute('aria-labelledby'),a[j].id);eq(a[j].getAttribute('aria-controls'),panel.id);see(panel,tabs[j].content)}",
      'tabs',
      { required: ['useId'] },
    ),
    t(
      'LoadMore',
      'Label a select Kind (all, film, play, comedy, music). Fetch getShowsPage({kind,page}) from page 1. Append titles, showing disabled Loading... or Load more while hasMore. End with “That’s every show.” Reset on a kind change and ignore outdated answers.',
      "const [kind,k]=useState('all'),[page,p]=useState(1),[a,set]=useState([]),[busy,b]=useState(true),[more,h]=useState(true);useEffect(()=>{let live=true;b(true);getShowsPage({kind,page}).then(x=>{if(!live)return;set(v=>[...v,...x.shows]);h(x.hasMore);b(false)});return ()=>{live=false}},[kind,page]);return <><label>Kind<select value={kind} onChange={e=>{set([]);p(1);h(true);k(e.target.value)}}>{['all','film','play','comedy','music'].map(s=><option key={s}>{s}</option>)}</select></label><ul>{a.map(x=><li key={x.id}>{x.title}</li>)}</ul>{more?<button disabled={busy} onClick={()=>{b(true);p(page+1)}}>{busy?'Loading...':'Load more'}</button>:<p>That's every show.</p>}</>",
      "m();eq(req(0).args,[{kind:'all',page:1}]);await reply(0,{shows:[shows[0]],hasMore:true});const b=btn('Load more');click(b);click(b);eq(requests.length,2);type('select','comedy');eq(req(2).args,[{kind:'comedy',page:1}]);await reply(2,{shows:[shows[4]],hasMore:false});await reply(1,{shows:[shows[1]],hasMore:true});lines('li',['Biryani Bros']);see('p',\"That's every show.\")",
    ),
    t(
      'Rating label,value,defaultValue,onChange',
      'Show the label as a fieldset legend and five radios labelled 1 star through 5 stars. If value is supplied, send numeric changes but wait for the parent. Otherwise start at defaultValue, update locally and notify when provided.',
      "const [v,set]=useState(defaultValue),id=useId();return <fieldset><legend>{label}</legend>{[1,2,3,4,5].map(n=><label key={n}><input type='radio' name={id} checked={(value===undefined?v:value)===n} onChange={()=>{if(value===undefined)set(n);onChange?.(n)}}/>{n} star{n!==1&&'s'}</label>)}</fieldset>",
      "const f=spy(),radios=()=>all('[type=radio]'),value=()=>radios().findIndex(x=>x.checked)+1;m({label:'Stars',defaultValue:3});see('fieldset legend','Stars');eq(value(),3);click(radios()[4]);eq(value(),5);clear();m({label:'Stars',value:2,onChange:f});click(radios()[3]);eq(f.calls,[[4]]);eq(value(),2);m({label:'Stars',value:4,onChange:f});eq(value(),4)",
      "label:'Rate the show',defaultValue:3,onChange:log",
    ),
    t(
      'Watchlist shows,extra',
      'Render My watchlist and Open for N s counting every second. List each title with a Note for title field and Remove title. Add extra once with Add title. Preserve other notes after removal. Clear the timer on unmount.',
      'const [a,set]=useState(shows),[n,b]=useState(0);useEffect(()=>{const i=setInterval(()=>b(v=>v+1),1000);return ()=>clearInterval(i)},[]);return <><h2>My watchlist</h2><p>Open for {n} s</p><ul>{a.map(x=><li key={x.id}>{x.title}<label>Note for {x.title}<input/></label><button onClick={()=>set(a.filter(s=>s.id!==x.id))}>Remove {x.title}</button></li>)}</ul>{!a.some(x=>x.id===extra.id)&&<button onClick={()=>set([...a,extra])}>Add {extra.title}</button>}</>',
      "const tick=clock();m({shows:Object.freeze(shows.slice(1,3)),extra:shows[3]});tick(3000);see('p','Open for 3 s');click('Add Raag Diwali');type(all('input')[1],'hello');click('Remove Pune 52');eq(get('input').value,'hello');eq(all('li').length,2);clear();eq(timers.size,0)",
      'shows:shows.slice(1,3),extra:shows[3]',
    ),
  ),
]
