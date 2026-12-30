import { c, t } from './helpers.mjs'
const toggle = 'function toggle(id){setPicked(a=>a.includes(id)?a.filter(x=>x!==id):[...a,id])}'
const kinds =
  "const kinds=['film','play','comedy','music'];const languages=['All','Hindi','Marathi','English']"
const fields =
  "<label>Language<select value={value.language} onChange={e=>onChange({...value,language:e.target.value})}>{languages.map(x=><option key={x}>{x}</option>)}</select></label>{kinds.map(k=><label key={k}><input type='checkbox' checked={value.kinds.includes(k)} onChange={()=>onChange({...value,kinds:kinds.filter(x=>x===k?!value.kinds.includes(k):value.kinds.includes(x))})}/>{k[0].toUpperCase()+k.slice(1)}</label>)}"
const cart =
  "export function cartReducer(cart,a){switch(a.type){case 'add':return cart.some(x=>x.id===a.item.id)?cart.map(x=>x.id===a.item.id?{...x,qty:x.qty+1}:x):[...cart,{...a.item,qty:1}];case 'remove':return cart.filter(x=>x.id!==a.id);case 'setQty':return cart.map(x=>x.id===a.id?{...x,qty:a.qty}:x).filter(x=>x.qty>0);case 'clear':return [];default:throw Error('Unknown action: '+a.type)}}"
const search = "const [q,setQ]=useState('');"
const filter = 's.title.toLowerCase().includes(q.trim().toLowerCase())'
const summary = '<p>{x.length} seats in your basket</p>'
const remove =
  '<ul>{x.map(s=><li key={s}>{s}<button onClick={()=>remove(s)}>Remove {s}</button></li>)}</ul>'
export default [
  c(
    'State and re-renders',
    'A state setter requests a new render. A handler still sees the snapshot it captured. When several updates depend on the previous count, pass an updater function so React applies each to the pending value.',
    'const [n,setN] = useState(0)\nconst increment = () => setN(previous => previous + 1)',
    t(
      'TicketCount price',
      'Start at one ticket. Place − and + buttons around a paragraph showing the singular or plural count. Disable them at 1 and 10 respectively. Show Total ₹ and the cost below.',
      "const [n,set]=useState(1);return <><button disabled={n===1} onClick={()=>set(n-1)}>−</button><p>{n} ticket{n!==1&&'s'}</p><button disabled={n===10} onClick={()=>set(n+1)}>+</button><p>Total ₹{n*price}</p></>",
      "m({price:150});lines('p',['1 ticket','Total ₹150']);ok(get('button').disabled,'Disable minus at 1');for(let i=0;i<9;i++)click('+');ok(btn('+').disabled,'Disable plus at 10');click(get('button'));lines('p',['9 tickets','Total ₹1350'])",
      'price:500',
    ),
    t(
      'Interested',
      'Toggle Interested with aria-pressed starting false. Swap the reminder paragraph between the two sentences in Test case.',
      "const [on,set]=useState(false);return <><button aria-pressed={on} onClick={()=>set(!on)}>Interested</button><p>{on?'We will remind you before the show.':'Get a reminder before the show.'}</p></>",
      "m();pressed('Interested',false);see('p','Get a reminder before the show.');click('Interested');pressed('Interested',true);see('p','We will remind you before the show.');click('Interested');pressed('Interested',false)",
    ),
    t(
      'AddThree',
      'Start with 2 seats held in a paragraph. +1 seat calls addOne once. +3 seats calls it three times. Make batched updates accumulate.',
      'const [n,set]=useState(2);function addOne(){set(x=>x+1)}return <><p>{n} seats held</p><button onClick={addOne}>+1 seat</button><button onClick={()=>{addOne();addOne();addOne()}}>+3 seats</button></>',
      "m();see('p','2 seats held');click('+3 seats');see('p','5 seats held');click('+1 seat');click('+3 seats');see('p','9 seats held')",
    ),
    t(
      'WalkIn left',
      'Show counts in two paragraphs using “0 sold at the gate” and “5 seats left”. Each Sell a ticket click transfers one seat. Disable when sold out.',
      'const [n,set]=useState(0);return <><p>{n} sold at the gate</p><p>{left-n} seats left</p><button disabled={n>=left} onClick={()=>set(n+1)}>Sell a ticket</button></>',
      "m({left:2});click('Sell a ticket');lines('p',['1 sold at the gate','1 seats left']);click('Sell a ticket');ok(get('button').disabled,'Stop at capacity')",
      'left:5',
    ),
  ),
  c(
    'Updating objects and arrays',
    'Each state update needs a new reference. Spread copies just one level. When a contact changes an alert preference, copy both the contact and its alerts. Map changes one order line and filter removes it.',
    'setOrder(old => ({ ...old, alerts: { ...old.alerts, sms: false } }))',
    t(
      'SeatPicker seats,taken',
      'Make a button per seat with aria-pressed. Toggle seats in pick order. Disable taken seats and unselected seats at the six-seat limit. Show “No seats picked yet” or “Your seats: Q3, Q1”.',
      'const [picked,setPicked]=useState([]);' +
        toggle +
        "return <div>{seats.map(s=><button key={s} disabled={taken.includes(s)||picked.length===6&&!picked.includes(s)} aria-pressed={picked.includes(s)} onClick={()=>toggle(s)}>{s}</button>)}<p>{picked.length?'Your seats: '+picked.join(', '):'No seats picked yet'}</p></div>",
      "m(row);see('p','No seats picked yet');ok(btn('Q2').disabled,'Block taken seats');click('Q3');click('Q1');see('p','Your seats: Q3, Q1');for(const x of [4,6,7,8])click('Q'+x);ok(btn('Q9').disabled,'Enforce limit');click('Q1');pressed('Q1',false);ok(!btn('Q9').disabled,'Release seat')",
      '...row',
    ),
    t(
      'Contact',
      'Keep contact details in one object. Label #contact-name Name and #contact-phone Phone (tel). Add pressed SMS and WhatsApp toggles. Reflect both fields and alerts in three paragraphs.',
      "const [x,set]=useState({name:'',phone:'',alerts:{sms:true,whatsapp:false}});function flip(k){set({...x,alerts:{...x.alerts,[k]:!x.alerts[k]}})}return <><label>Name<input id='contact-name' value={x.name} onChange={e=>set({...x,name:e.target.value})}/></label><label>Phone<input id='contact-phone' type='tel' value={x.phone} onChange={e=>set({...x,phone:e.target.value})}/></label><button aria-pressed={x.alerts.sms} onClick={()=>flip('sms')}>SMS</button><button aria-pressed={x.alerts.whatsapp} onClick={()=>flip('whatsapp')}>WhatsApp</button><p>Name: {x.name}</p><p>Phone: {x.phone}</p><p>Alerts: SMS {x.alerts.sms?'on':'off'}, WhatsApp {x.alerts.whatsapp?'on':'off'}</p></>",
      "m();pressed('SMS',true);pressed('WhatsApp',false);type('#contact-name','Mira');type('#contact-phone','123');click('WhatsApp');click('SMS');lines('p',['Name: Mira','Phone: 123','Alerts: SMS off, WhatsApp on'])",
    ),
    t(
      'Snacks menu',
      'Generate Add buttons from menu. Show No snacks yet, then list lines as Chai × 2 with − and + controls. Combine repeats and remove zero quantities.',
      'const [a,set]=useState([]);function change(id,d){set(a.some(x=>x.id===id)?a.map(x=>x.id===id?{id,qty:x.qty+d}:x).filter(x=>x.qty):[...a,{id,qty:1}])}return <>{menu.map(x=><button key={x.id} onClick={()=>change(x.id,1)}>Add {x.name}</button>)}{!a.length?<p>No snacks yet</p>:<ul>{a.map(x=><li key={x.id}>{menu.find(s=>s.id===x.id).name} × {x.qty}<button onClick={()=>change(x.id,-1)}>−</button><button onClick={()=>change(x.id,1)}>+</button></li>)}</ul>}</>',
      "m({menu:snacks});see('p','No snacks yet');click('Add Chai');click('Add Chai');click('+');ok(txt('li').includes('Chai × 3'),'Increment Chai');for(let i=0;i<3;i++)click(get('li button'));see('p','No snacks yet')",
      'menu:snacks',
    ),
    t(
      'SavedShows shows',
      'List the shows with a Save button each. After a click it becomes disabled and says Saved. Below, show Nothing saved yet or N saved.',
      "const [ids,set]=useState([]);return <><ul>{shows.map(s=><li key={s.id}>{s.title}<button disabled={ids.includes(s.id)} onClick={()=>set([...ids,s.id])}>{ids.includes(s.id)?'Saved':'Save'}</button></li>)}</ul><p>{ids.length?ids.length+' saved':'Nothing saved yet'}</p></>",
      "m({shows});see('p','Nothing saved yet');click('Save');ok(btn('Saved').disabled,'Disable saved');click('Save');see('p','2 saved');eq(all('li').length,shows.length)",
      'shows:shows.slice(0,3)',
    ),
  ),
  c(
    'Controlled forms',
    'With a controlled input, state supplies the value and each change updates state immediately. Use checked for checkboxes. Initialize text to an empty string and validate during render once the visitor attempts submission.',
    "const [name,setName] = useState('')\nreturn <input value={name} onChange={e=>setName(e.target.value)} />",
    t(
      'BookingForm onBook',
      'Build a controlled form with Name, Phone (tel), Seats (1–6, default 2), I agree to the terms and Book. After submission show the individual errors in Test case until each is fixed. Require a trimmed name, ten phone digits and consent. Send {name,phone,seats} with numeric seats.',
      "const [name,n]=useState(''),[phone,p]=useState(''),[seats,s]=useState(2),[agreed,a]=useState(false),[attempt,b]=useState(false);const errors=[!name.trim()&&'Enter your name',!/^[0-9]{10}$/.test(phone)&&'Enter a 10-digit phone number',!agreed&&'Accept the terms to book'].filter(Boolean);return <form onSubmit={e=>{e.preventDefault();b(true);if(!errors.length)onBook({name:name.trim(),phone,seats})}}><label>Name<input value={name} onChange={e=>n(e.target.value)}/></label><label>Phone<input type='tel' value={phone} onChange={e=>p(e.target.value)}/></label><label>Seats<select value={seats} onChange={e=>s(+e.target.value)}>{[1,2,3,4,5,6].map(i=><option key={i}>{i}</option>)}</select></label><label><input type='checkbox' checked={agreed} onChange={e=>a(e.target.checked)}/>I agree to the terms</label><button>Book</button>{attempt&&errors.map(x=><p key={x}>{x}</p>)}</form>",
      "const f=spy();m({onBook:f});eq(get('select').value,'2');lines('p',[]);click('Book');lines('p',['Enter your name','Enter a 10-digit phone number','Accept the terms to book']);type('input',' Ana ');type('[type=tel]','1234567890');type('select','3');click(get('[type=checkbox]'));lines('p',[]);submit();eq(f.calls,[[{name:'Ana',phone:'1234567890',seats:3}]])",
      'onBook:log',
    ),
    t(
      'PromoCode onApply',
      'Label an input Promo code. Uppercase and truncate to eight characters as you type. Show N of 8 in a paragraph. Enable Apply only at eight and submit the code to onApply.',
      "const [v,set]=useState('');return <form onSubmit={e=>{e.preventDefault();if(v.length===8)onApply(v)}}><label>Promo code<input value={v} onChange={e=>set(e.target.value.toUpperCase().slice(0,8))}/></label><button disabled={v.length!==8}>Apply</button><p>{v.length} of 8</p></form>",
      "const f=spy();m({onApply:f});type('input','abc');see('p','3 of 8');ok(btn('Apply').disabled,'Disable short codes');type('input','diwali26x');eq(get('input').value,'DIWALI26');click('Apply');eq(f.calls,[['DIWALI26']])",
      'onApply:log',
    ),
    t(
      'Filters onChange',
      'Render Language and four labelled kind checkboxes, initially All and all checked. Report {language,kinds} once per change in the supplied kind order.',
      "const [value,set]=useState({language:'All',kinds});function update(next){set(next);onChange(next)}return <>" +
        fields.replaceAll('=>onChange(', '=>update(') +
        '</>',
      "const f=spy();m({onChange:f});eq(f.calls,[]);type('select','Marathi');click(all('input')[2]);eq(f.calls,[[{language:'Marathi',kinds}],[{language:'Marathi',kinds:['film','play','music']}]]);click(all('input')[2]);eq(f.calls.at(-1)[0].kinds,kinds)",
      'onChange:log',
      { setup: kinds },
    ),
    t(
      'Feedback onSend',
      'Control all fields with one handler. Ask How was the show? with Loved it, It was fine, Not for me (loved, fine, no). Collect Email and Comments and send {rating,email,comments} on Send.',
      "const [x,set]=useState({rating:'',email:'',comments:''});function handleChange(e){set({...x,[e.target.name]:e.target.value})}return <form onSubmit={e=>{e.preventDefault();onSend(x)}}><fieldset><legend>How was the show?</legend>{Object.entries({loved:'Loved it',fine:'It was fine',no:'Not for me'}).map(([k,v])=><label key={k}><input type='radio' name='rating' value={k} checked={x.rating===k} onChange={handleChange}/>{v}</label>)}</fieldset><label>Email<input name='email' value={x.email} onChange={handleChange}/></label><label>Comments<textarea name='comments' value={x.comments} onChange={handleChange}/></label><button>Send</button></form>",
      "const f=spy();m({onSend:f});eq(all('[type=radio]').length,3);click(get('[value=loved]'));type('[name=email]','a@example.org');type('textarea','Nice');click('Send');eq(f.calls,[[{rating:'loved',email:'a@example.org',comments:'Nice'}]])",
      'onSend:log',
    ),
  ),
  c(
    'Lifting state up',
    'If removing a seat in one panel must update the map as well, let the common parent own the selection. Pass the same list down to both children and use callbacks to request changes.',
    'const [day,setDay] = useState(days[0])\nreturn <DayTabs days={days} value={day} onChange={setDay} />',
    t(
      'BookingPanel row',
      'Share one selection between the supplied SeatMap and Basket. Toggle seats in pick order. Removal from the basket must unpress the matching seat.',
      'const [picked,setPicked]=useState([]);' +
        toggle +
        'return <><SeatMap {...row} picked={picked} onToggle={toggle}/><Basket picked={picked} price={row.price} onRemove={toggle}/></>',
      "m({row});click('Q1');click('Q3');btn('Pay ₹360');click('Remove Q1');pressed('Q1',false);pressed('Q3',true);btn('Pay ₹180')",
      'row',
      {
        setup:
          'function SeatMap({seats,taken,picked,onToggle}){return seats.map(s=><button key={s} disabled={taken.includes(s)} aria-pressed={picked.includes(s)} onClick={()=>onToggle(s)}>{s}</button>)}function Basket({picked,price,onRemove}){return <div>{picked.map(s=><button key={s} onClick={()=>onRemove(s)}>Remove {s}</button>)}<button>Pay ₹{price*picked.length}</button></div>}',
      },
    ),
    t(
      'DayTabs days,value,onChange',
      'Render day buttons inside div.day-tabs. Derive aria-pressed solely from value. Report clicks with onChange(day).',
      "<div className='day-tabs'>{days.map(d=><button key={d} aria-pressed={value===d} onClick={()=>onChange(d)}>{d}</button>)}</div>",
      "const f=spy(),p={days:['Fri','Sat'],onChange:f};m({...p,value:'Fri'});click('Sat');eq(f.calls,[['Sat']]);pressed('Fri',true);m({...p,value:'Sat'});pressed('Sat',true)",
      "days:['Fri','Sat','Sun'],value:'Fri',onChange:log",
    ),
    t(
      'ShowsPage shows',
      'Control the supplied Filters and pass matching shows to ShowList. Start with All languages and all kinds. Both filters must match.',
      "const [value,set]=useState({language:'All',kinds});const visible=shows.filter(s=>(value.language==='All'||s.language===value.language)&&value.kinds.includes(s.kind));return <><Filters value={value} onChange={set}/><ShowList shows={visible}/></>",
      "m({shows});type('select','Marathi');lines('li',['Pune 52','Lal Batti']);click(get('input'));lines('li',['Lal Batti']);click(all('input')[1]);see('p','No shows match')",
      'shows',
      {
        setup:
          kinds +
          ';function Filters({value,onChange}){return <>' +
          fields +
          '</>}function ShowList({shows}){return shows.length?<ul>{shows.map(s=><li key={s.id}>{s.title}</li>)}</ul>:<p>No shows match</p>}',
      },
    ),
    t(
      'CheckoutPage initial',
      'Keep SeatCount and SeatList synchronized. Start from initial and let each Remove button update both children.',
      'const [x,set]=useState(initial);return <><SeatCount x={x}/><SeatList x={x} remove={s=>set(x.filter(v=>v!==s))}/></>',
      "m({initial:['B1','B2','B3']});click('Remove B2');see('p','2 seats in your basket');eq(all('li').length,2)",
      "initial:['E7','E8','E9']",
      {
        setup:
          'function SeatCount({x}){return ' +
          summary +
          '}function SeatList({x,remove}){return ' +
          remove +
          '}',
      },
    ),
  ),
  c(
    'Deriving values',
    'Store only information the visitor changes. Calculate totals, counts and matches during render. Keep a selected ID instead of a copied show so price and availability updates from the parent remain visible.',
    'const selected = shows.find(s => s.id === id)\nconst total = picked.length * price',
    t(
      'Checkout picked,rows,prices',
      'Look up each seat’s class by its first letter, then its price. Render a list like A7, Front, ₹120 or a No seats picked paragraph. Show the seat sum, ₹20 fee per ticket and final total as in Test case.',
      'const total=picked.reduce((a,s)=>a+prices[rows[s[0]]],0),fee=20*picked.length;return <>{picked.length?<ul>{picked.map(s=><li key={s}>{s}, {rows[s[0]]}, ₹{prices[rows[s[0]]]}</li>)}</ul>:<p>No seats picked</p>}<p>Seats ₹{total}</p><p>Booking fee ₹{fee}</p><p>Total ₹{total+fee}</p></>',
      "const p={rows:{A:'Front',S:'Balcony'},prices:{Front:120,Balcony:240}};m({...p,picked:['A7','S11']});lines('li',['A7, Front, ₹120','S11, Balcony, ₹240']);lines('p',['Seats ₹360','Booking fee ₹40','Total ₹400']);m({...p,picked:[]});see('p','No seats picked')",
      "picked:['A7','S11'],rows:{A:'Front',S:'Balcony'},prices:{Front:120,Balcony:240}",
    ),
    t(
      'ShowSearch shows',
      'Control Search shows (search) and Kind (all, film, play, comedy, music). List matching titles using trimmed case-insensitive substring search and kind. Show N shows, 1 show or No shows match.',
      search +
        "const [k,set]=useState('all');const a=shows.filter(s=>" +
        filter +
        "&&(k==='all'||s.kind===k));return <><label>Search shows<input type='search' value={q} onChange={e=>setQ(e.target.value)}/></label><label>Kind<select value={k} onChange={e=>set(e.target.value)}>{['all',...kinds].map(x=><option value={x} key={x}>{x[0].toUpperCase()+x.slice(1)}</option>)}</select></label><p>{!a.length?'No shows match':a.length===1?'1 show':a.length+' shows'}</p><ul>{a.map(s=><li key={s.id}>{s.title}</li>)}</ul></>",
      "m({shows});see('p','8 shows');type('input',' PUne ');lines('li',['Pune 52']);see('p','1 show');type('select','play');see('p','No shows match');m({shows:[{id:3,title:'Pune',kind:'play'}]});see('li','Pune')",
      'shows',
      { setup: kinds },
    ),
    t(
      'Basket initial,price',
      'Store seats only. Show N seats, a list with Remove buttons and a Pay ₹ button. Update the total after removals and price changes.',
      'const [x,set]=useState(initial);const remove=s=>set(x.filter(v=>v!==s));return <><p>{x.length} seats</p>' +
        remove +
        '<button>Pay ₹{x.length*price}</button></>',
      "const initial=['A','B','C'];m({initial,price:100});click('Remove B');see('p','2 seats');btn('Pay ₹200');m({initial,price:120});btn('Pay ₹240')",
      "initial:['E7','E8','E9'],price:180",
    ),
    t(
      'SelectedShow shows',
      'Render time and title buttons with aria-pressed. Start with Pick a show. Display the current title, venue and seats left as in Test case. Keep the selection current after new availability arrives.',
      "const [id,set]=useState(null),x=shows.find(s=>s.id===id);return <>{shows.map(s=><button key={s.id} aria-pressed={id===s.id} onClick={()=>set(s.id)}>{s.time} {s.title}</button>)}<p>{x?x.title+' at '+x.venue+': '+x.left+' seats left':'Pick a show'}</p></>",
      "m({shows});see('p','Pick a show');click(all('button')[1]);m({shows:shows.map(x=>({...x,left:4}))});see('p','Pune 52 at Nilambari Cinema: 4 seats left');eq(all('button')[1].getAttribute('aria-pressed'),'true')",
      'shows:shows.slice(0,3)',
    ),
  ),
  c(
    'Reducers and actions',
    'A reducer describes a transition from current state and a named action to next state. Keep it pure. Put limits and reset rules there so every control uses the same rules. useReducer provides the current value and a stable dispatch function.',
    "const [cart, dispatch] = useReducer(cartReducer, [])\ndispatch({type:'remove', id:'chai'})",
    t(
      'cartReducer',
      'Export cartReducer(cart,action). add with item increments or appends with qty 1. remove by id, setQty by id (zero removes), clear all. Throw Error for unknown actions as in Test case.',
      '!' + cart,
      "const r=unit.cartReducer,item=snacks[0],add={type:'add',item},a=Object.freeze([Object.freeze({...item,qty:1})]);eq(r([],add),a);eq(r(a,add)[0].qty,2);eq(r(a,{type:'setQty',id:item.id,qty:5})[0].qty,5);for(const type of ['clear','remove','setQty'])eq(r(a,{type,id:item.id,qty:0}),[]);let msg;try{r(a,{type:'bad'})}catch(e){msg=e.message}eq(msg,'Unknown action: bad')",
      ":draw(<pre>{JSON.stringify(unit.cartReducer([],{type:'add',item:snacks[1]}),null,2)}</pre>)",
      { start: 'export function cartReducer(cart,action){}', file: 'cart.js' },
    ),
    t(
      'BookingSteps',
      'Export bookingFlow(step,action) for seats, details, pay and done. Handle next, back and restart, keeping done terminal until restart. Throw Unknown action: type otherwise. Use it in a four-step UI with Back, Next, Pay and Book again.',
      "!const steps=['seats','details','pay','done'];export function bookingFlow(step,{type}){const i=steps.indexOf(step);if(type==='next')return steps[Math.min(3,i+1)];if(type==='back')return steps[i===3?3:Math.max(0,i-1)];if(type==='restart')return 'seats';throw Error('Unknown action: '+type)}export default function BookingSteps(){const [s,d]=useReducer(bookingFlow,'seats'),i=steps.indexOf(s);return <><h2>Step {i+1} of 4: {['Pick your seats','Your details','Pay','Booked'][i]}</h2>{i===3?<><p>Your tickets are booked.</p><button onClick={()=>d({type:'restart'})}>Book again</button></>:<><button disabled={!i} onClick={()=>d({type:'back'})}>Back</button><button onClick={()=>d({type:'next'})}>{i===2?'Pay':'Next'}</button></>}</>}",
      "m();see('h2','Step 1 of 4: Pick your seats');ok(btn('Back').disabled,'Disable Back');click('Next');see('h2','Step 2 of 4: Your details');click('Next');see('h2','Step 3 of 4: Pay');click('Pay');see('h2','Step 4 of 4: Booked');see('p','Your tickets are booked.');eq(unit.bookingFlow('done',{type:'back'}),'done');click('Book again');btn('Next')",
      '',
      { required: ['useReducer'] },
    ),
    t(
      'Basket',
      'Connect the supplied reducer and snacks with useReducer. Show Snacks with Add controls, then Your basket. Include One less, One more and Remove actions per item, a total and Clear basket. Show Your basket is empty when empty.',
      "const [a,d]=useReducer(cartReducer,[]);const add=item=>d({type:'add',item});return <><h2>Snacks</h2><ul>{snacks.map(s=><li key={s.id}>{s.name} ₹{s.price}<button onClick={()=>add(s)}>Add {s.name}</button></li>)}</ul><h2>Your basket</h2>{!a.length?<p>Your basket is empty</p>:<><ul>{a.map(s=><li key={s.id}>{s.name} × {s.qty} ₹{s.price*s.qty}<button onClick={()=>d({type:'setQty',id:s.id,qty:s.qty-1})}>One less {s.name}</button><button onClick={()=>add(s)}>One more {s.name}</button><button onClick={()=>d({type:'remove',id:s.id})}>Remove {s.name}</button></li>)}</ul><p>Total: ₹{a.reduce((v,x)=>v+x.price*x.qty,0)}</p><button onClick={()=>d({type:'clear'})}>Clear basket</button></>}</>",
      "m();lines('h2',['Snacks','Your basket']);click('Add Samosa');click('One more Samosa');see('p','Total: ₹80');click('One less Samosa');click('Add Chai');click('Remove Samosa');see('p','Total: ₹30');click('Clear basket');see('p','Your basket is empty')",
      '',
      { setup: "import {snacks} from './parda';" + cart, required: ['useReducer'] },
    ),
    t(
      'GroupTickets',
      'Use one reducer, starting at Middle and zero tickets. Show Group tickets, class buttons with prices and aria-pressed, Tickets: N, add/remove buttons bounded to 0–10, Pay ₹ and Start again. Disable payment at zero.',
      "const initial={kind:'Middle',n:0};const [{kind,n},d]=useReducer((s,a)=>a==='reset'?initial:typeof a==='number'?{...s,n:s.n+a}:{...s,kind:a},initial);return <><h2>Group tickets</h2>{Object.keys(prices).map(k=><button key={k} aria-pressed={k===kind} onClick={()=>d(k)}>{k} ₹{prices[k]}</button>)}<p>Tickets: {n}</p><button disabled={n===10} onClick={()=>d(1)}>Add a ticket</button><button disabled={!n} onClick={()=>d(-1)}>Remove a ticket</button><button disabled={!n}>Pay ₹{n*prices[kind]}</button><button onClick={()=>d('reset')}>Start again</button></>",
      "m();pressed('Middle ₹180',true);click('Add a ticket');click('Balcony ₹240');btn('Pay ₹240');for(let i=0;i<9;i++)click('Add a ticket');ok(btn('Add a ticket').disabled,'Enforce 10 tickets');click('Start again');pressed('Middle ₹180',true);ok(btn('Pay ₹0').disabled,'Disable payment')",
      '',
      { setup: 'const prices={Front:120,Middle:180,Balcony:240}', required: ['useReducer'] },
    ),
  ),
  c(
    'State and the component tree',
    'React associates state with a component’s type, position and key. Change a key to reset a form for a different show. To preserve drafts, keep each form mounted and hide inactive ones. Nested component declarations create new types on every render.',
    '<ReviewForm key={show.id} show={show} />',
    t(
      'ReviewPanel shows',
      'Show Reviews and one pressed-state button per title. Start on the first show. Mount the supplied ReviewForm with a fresh identity each time the selection changes.',
      'const [s,set]=useState(shows[0]);return <><h2>Reviews</h2>{shows.map(x=><button key={x.id} aria-pressed={x===s} onClick={()=>set(x)}>{x.title}</button>)}<ReviewForm key={s.id} show={s}/></>',
      "m({shows});type('textarea','Great');click('Pune 52');eq(get('textarea').value,'');pressed('Pune 52',true);click('Post review');click(shows[0].title);see('p','0 of 200 characters')",
      'shows:shows.slice(0,3)',
      {
        setup:
          "function ReviewForm({show}){const [v,set]=useState(''),[sent,post]=useState(false);return sent?<p>Thanks! Your review of {show.title} is posted.</p>:<><label>Your review of {show.title}<textarea maxLength={200} value={v} onChange={e=>set(e.target.value)}/></label><p>{v.length} of 200 characters</p><button onClick={()=>post(true)}>Post review</button></>}",
      },
    ),
    t(
      'TicketsBox',
      'Render Tickets, a Large text toggle and TicketCount. Add large-text to the wrapper when pressed without resetting the counter.',
      "const [big,set]=useState(false);return <><h2>Tickets</h2><button aria-pressed={big} onClick={()=>set(!big)}>Large text</button><div className={big?'large-text':''}><TicketCount/></div></>",
      "m();click('One ticket more');click('Large text');pressed('Large text',true);see('.large-text p','Tickets: 2');click('Large text');see('p','Tickets: 2')",
      '',
      {
        setup:
          "function TicketCount(){const [n,set]=useState(1);return <><button aria-label='One ticket less' disabled={n===1} onClick={()=>set(n-1)}>−</button><p>Tickets: {n}</p><button aria-label='One ticket more' onClick={()=>set(n+1)}>+</button></>}",
      },
    ),
    t(
      'NoticeTabs',
      'Show Diwali notice and a pressed-state tab per language. Start in English. Keep all three NoticeDraft instances mounted and hide inactive wrappers using hidden.',
      'const [l,set]=useState(languages[0]);return <><h2>Diwali notice</h2>{languages.map(x=><button key={x} aria-pressed={l===x} onClick={()=>set(x)}>{x}</button>)}{languages.map(x=><div key={x} hidden={x!==l}><NoticeDraft language={x}/></div>)}</>',
      "m();const box=()=>all('textarea').find(x=>!x.closest('[hidden]'));type(box(),'First');click('Marathi');eq(box().value,'');type(box(),'Second');click('English');eq(box().value,'First');eq(all('textarea').length,3)",
      '',
      {
        setup:
          "const languages=['English','Marathi','Hindi'];function NoticeDraft({language}){const [v,set]=useState('');return <label>Notice in {language}<textarea value={v} onChange={e=>set(e.target.value)}/>{v.split(/\\s+/).filter(Boolean).length} words</label>}",
      },
    ),
    t(
      'SearchPage shows',
      'Define SearchBox outside SearchPage. Keep its Search shows input focused while typing. Filter titles ignoring case and surrounding spaces. Render Found: N and a list of titles.',
      search +
        'const a=shows.filter(s=>' +
        filter +
        ');return <><SearchBox value={q} onChange={setQ}/><p>Found: {a.length}</p><ul>{a.map(s=><li key={s.id}>{s.title}</li>)}</ul></>',
      "m({shows});const x=get('input');x.focus();type(x,'p');type(x,' PuNe ');ok(x===get('input'),'Keep the input mounted');see('p','Found: 1');lines('li',['Pune 52'])",
      'shows',
      {
        setup:
          "function SearchBox({value,onChange}){return <label>Search shows<input type='search' value={value} onChange={e=>onChange(e.target.value)}/></label>}",
      },
    ),
  ),
]
