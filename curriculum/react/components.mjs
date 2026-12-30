import { c, t } from './helpers.mjs'
const search =
  '<label htmlFor="show-search">Search shows</label><input id="show-search" type="search" name="q" placeholder="Film, play or artist"/><button>Search</button>'
const card =
  '<article><h2>{show.title}</h2><p>{show.venue}, {show.area}</p><p>{show.day}, {show.time}</p><p>{show.language}, {show.certificate}</p><p>From ₹{show.priceFrom}</p><p>{show.seats-show.booked} seats left</p></article>'
const checkCard =
  "see('article h2',s.title);lines('article p',[s.venue+', '+s.area,s.day+', '+s.time,s.language+', '+s.certificate,'From ₹'+s.priceFrom,(s.seats-s.booked)+' seats left'])"
const seatText =
  'Use an article with an h2 title and five paragraphs. Show venue and area, day and time, language and certificate (each pair comma-separated), From ₹ followed by priceFrom, and the remaining number plus ‘seats left’. Subtract booked from seats.'
const searchCheck =
  "see('form label','Search shows');const x=get('input');eq([x.id,x.type,x.placeholder,get('label').htmlFor],['show-search','search','Film, play or artist','show-search']);see('button','Search')"
export default [
  c(
    'Your first React components',
    'Parda needs a reliable show page. A component is a function that returns a description of the UI. JSX treats lowercase tags as HTML and capitalized names as components. Use braces for values and a fragment to group siblings without adding a wrapper.',
    'function Film({title}) {\n  return <h2>Tonight: {title}</h2>\n}',
    t(
      'Header',
      'Render a header containing only an h1 with Parda and a paragraph with “Tickets for Pune’s own cinemas and stages”. Use a straight apostrophe and className site-header.',
      "<header className='site-header'><h1>Parda</h1><p>Tickets for Pune's own cinemas and stages</p></header>",
      "m();get('header.site-header');eq([...get('header').children].map(x=>x.tagName),['H1','P']);see('h1','Parda');see('p',\"Tickets for Pune's own cinemas and stages\")",
    ),
    t(
      'ShowCard',
      seatText.replace('language and certificate', 'language and duration') +
        ' Read the supplied show variable. Turn minutes into hours and remaining minutes, e.g. 2 h 22 min.',
      card.replace('{show.certificate}', '{Math.floor(show.minutes/60)} h {show.minutes%60} min'),
      'for(const s of [shows[0],shows[2]]){window.show=s;m();' +
        checkCard.replace('s.certificate', "Math.floor(s.minutes/60)+' h '+s.minutes%60+' min'") +
        '}',
      ':window.show=shows[0];m()',
      { setup: '// Parda supplies a global show variable. See Preview input.' },
    ),
    t(
      'SearchBar',
      'Build a form with a Search shows label linked to a search input by show-search. Use the placeholder Film, play or artist and finish with a Search button.',
      '<form>' + search + '</form>',
      'm();' + searchCheck,
    ),
    t(
      'Notice',
      'Group an h2 Before you book, a paragraph describing the hold, a horizontal rule and a contact paragraph. Use holdMinutes and match the text in Test case.',
      '<> <h2>Before you book</h2><p>Seats are held for {holdMinutes} minutes while you pay.</p><hr/><p>Questions? Write to help@parda.example.</p></>',
      "m();see('h2','Before you book');get('p + hr + p');lines('p',['Seats are held for 10 minutes while you pay.','Questions? Write to help@parda.example.'])",
      '',
      { setup: 'const holdMinutes=10' },
    ),
  ),
  c(
    'Props',
    'Props are read-only inputs. Pass data down from a parent and derive presentation without changing the object. Nested JSX arrives as children. A default parameter applies only when the prop is omitted or undefined, so a zero fee remains valid.',
    "function Tag({children, tone='plain'}) {\n  return <span className={tone}>{children}</span>\n}",
    t(
      'ShowCard show',
      seatText,
      card,
      'for(const s of [shows[1],shows[2]]){m({show:s});' + checkCard + '}',
      'show:shows[0]',
    ),
    t(
      'Panel title,children',
      'Wrap the supplied children in a section below an h2 containing title. Preserve their markup and order.',
      '<section><h2>{title}</h2>{children}</section>',
      "m({title:'Basket',children:<><p>One</p><p>Two</p></>});see('section h2','Basket');lines('section p',['One','Two']);m({title:'Help',children:<button>OK</button>});see('section h2 + button','OK')",
      "title:'Your basket',children:<p>2 tickets</p>",
    ),
    t(
      'Price seats,price,fee',
      'Show one paragraph like “2 seats at ₹180 + ₹40 fee = ₹400”. The per-seat fee defaults to 20 and may be zero.',
      'const rate=fee??20;return <p>{seats} seats at ₹{price} + ₹{seats*rate} fee = ₹{seats*(price+rate)}</p>',
      "m({seats:2,price:180});see('p','2 seats at ₹180 + ₹40 fee = ₹400');m({seats:4,price:120,fee:0});see('p','4 seats at ₹120 + ₹0 fee = ₹480')",
      'seats:2,price:180',
    ),
    t(
      'OfferPrice price,off',
      'Calculate the discounted price without overwriting props. Show a paragraph like “₹150 in Diwali week, was ₹180”.',
      '<p>₹{price-off} in Diwali week, was ₹{price}</p>',
      "m({price:180,off:30});see('p','₹150 in Diwali week, was ₹180');m({price:250,off:50});see('p','₹200 in Diwali week, was ₹250')",
      'price:180,off:30',
    ),
  ),
  c(
    'Lists and keys',
    'A key identifies a sibling across renders. Use a stable booking ID rather than a position so local input state follows its booking after sorting. Filter the source array before mapping it to elements.',
    'const cards = shows.map(s => <article key={s.id}>{s.title}</article>)',
    t(
      'ShowList',
      'Map the supplied shows to a ul in order. Each li needs a stable key, h3 title and a paragraph like “Hindi film, 142 min”.',
      '<ul>{shows.map(s=><li key={s.id}><h3>{s.title}</h3><p>{s.language} {s.kind}, {s.minutes} min</p></li>)}</ul>',
      "m();lines('ul li h3',shows.map(s=>s.title));lines('li p',shows.map(s=>s.language+' '+s.kind+', '+s.minutes+' min'))",
      '',
      { setup: "import {shows} from './parda'", required: ['key'] },
    ),
    t(
      'Genres genres',
      'Map unique genre names to keyed items inside a ul with className genres.',
      '<ul className="genres">{genres.map(g=><li key={g}>{g}</li>)}</ul>',
      "m({genres:['drama','music']});lines('ul li',['drama','music']);m({genres:[]});lines('li',[])",
      "genres:['comedy','drama']",
      { required: ['key'] },
    ),
    t(
      'Showtimes showId',
      'Filter showtimes by show ID. For each day in data order, render an h3 then a ul with “time, venue” for each performance. Use keys for both levels.',
      'const slots=showtimes.filter(x=>x.show===showId);return <>{[...new Set(slots.map(s=>s.day))].map(day=><section key={day}><h3>{day}</h3><ul>{slots.filter(s=>s.day===day).map(s=><li key={s.id}>{s.time}, {s.venue}</li>)}</ul></section>)}</>',
      "for(const id of ['S01','S14']){m({showId:id});const a=times.filter(x=>x.show===id);lines('h3',[...new Set(a.map(x=>x.day))]);lines('ul li',a.map(x=>x.time+', '+x.venue))}",
      "showId:'S01'",
      { setup: "import {times as showtimes} from './parda'", required: ['key'] },
    ),
    t(
      'BookingNotes bookings',
      'List each booking with show, day, time, venue and seats. Label its input “Note for ” followed by the show. Keep typed notes with the booking when the order changes.',
      "<ul>{bookings.map(b=><li key={b.id}>{b.show}, {b.day}, {b.time}<p>{b.venue}, {b.seats.join(', ')}</p><label>Note for {b.show}<input/></label></li>)}</ul>",
      "m({bookings});type(get('li input'),'Aisle');m({bookings:[...bookings].reverse()});eq(all('input').at(-1).value,'Aisle','Note moved');ok(txt(all('li').at(-1)).includes(bookings[0].show),'Show missing')",
      'bookings',
    ),
  ),
  c(
    'Conditional rendering',
    'Work out the seats left first. Return early for sold-out or unrestricted cases. JSX skips false, null and undefined, but displays the number zero. Make the left side of a conditional expression a boolean.',
    'return count > 0 ? <span>{count}</span> : null',
    t(
      'SeatsBadge seats,booked',
      'Render a paragraph. For zero seats remaining say Sold out. From 1 through 20 say Only N left. Above 20 say N seats left.',
      "const n=seats-booked;return <p>{n===0?'Sold out':n<=20?'Only '+n+' left':n+' seats left'}</p>",
      "for(const [booked,label] of [[30,'Sold out'],[29,'Only 1 left'],[10,'Only 20 left'],[9,'21 seats left']]){m({seats:30,booked});see('p',label)}",
      'seats:100,booked:93',
    ),
    t(
      'CertificateNote certificate',
      'Render the adult or family note in a paragraph for A, UA 13+ and UA 7+ using the exact statements in Test case. Render nothing for U.',
      "if(certificate==='U')return null;return <p>{certificate==='A'?'Adults only: 18 and over':'Under '+certificate.slice(3,-1)+' only with an adult'}</p>",
      "for(const [certificate,s] of [['A','Adults only: 18 and over'],['UA 13+','Under 13 only with an adult'],['UA 7+','Under 7 only with an adult']]){m({certificate});see('p',s)}m({certificate:'U'});eq(host.childNodes.length,0)",
      "certificate:'UA 13+'",
    ),
    t(
      'Results query,shows',
      'Build a section with an h2 of the form 2 shows match "pune" or 1 show matches "pune". List title, venue and time separated by commas. For no matches use No shows match "pune" and the suggestion in Test case instead of a list.',
      "const n=shows.length;return <section><h2>{n===1?'1 show matches':(n||'No')+' shows match'} \"{query}\"</h2>{n?<ul>{shows.map(s=><li key={s.id}>{s.title}, {s.venue}, {s.time}</li>)}</ul>:<p>Try a film, a play or an artist.</p>}</section>",
      "for(const n of [2,1,0]){const a=shows.slice(0,n);m({shows:a,query:'tea'});see('section h2',['No shows match','1 show matches','2 shows match'][n]+' \"tea\"');lines('li',a.map(s=>[s.title,s.venue,s.time].join(', ')))}eq(all('ul').length,0);see('p','Try a film, a play or an artist.')",
      "query:'Pune',shows:[shows[1]]",
    ),
    t(
      'BasketButton count',
      'Show a Basket button. Append a count span only for positive values. Zero must leave neither text nor an empty span.',
      "<button>Basket{count>0&&<span className='count'>{count}</span>}</button>",
      "m({count:2});see('button span','2');m({count:0});see('button','Basket');eq(all('span').length,0)",
      'count:2',
    ),
  ),
  c(
    'Handling events',
    'Pass an event handler as a function. Calling it during render runs it before the visitor acts. Prevent the browser’s default submission to stay on the page. Stop propagation to keep a nested button from also opening its row.',
    'function go(e) {\n  e.stopPropagation()\n  onOpen(id)\n}',
    t(
      'SeatButton seat,taken,onPick',
      'Show seat on a button. Disable taken seats. A click calls onPick once with the seat ID.',
      '<button disabled={taken} onClick={()=>onPick(seat)}>{seat}</button>',
      "const f=spy();m({seat:'C1',onPick:f,taken:false});eq(f.calls,[]);click('C1');m({seat:'C2',onPick:f,taken:true});ok(btn('C2').disabled,'Disable taken seats');click('C2');eq(f.calls,[['C1']])",
      "seat:'B8',taken:false,onPick:log",
    ),
    t(
      'SearchForm onSearch',
      'Use the Search shows label, show-search ID, placeholder Film, play or artist, search input named q and Search button. Prevent navigation and send the trimmed query to onSearch.',
      "<form onSubmit={e=>{e.preventDefault();onSearch(new FormData(e.currentTarget).get('q').trim())}}>" +
        search +
        '</form>',
      'const f=spy();m({onSearch:f});' +
        searchCheck +
        ";eq(x.name,'q');type(x,'  Pune 52 ');submit();eq(f.calls,[['Pune 52']])",
      'onSearch:log',
    ),
    t(
      'ShowRow show,onOpen,onBook',
      'Use an article containing the title in h3, venue and time separated by a comma in a paragraph, and Book. Pass the show ID to onOpen when the row is clicked and only to onBook when Book is clicked.',
      '<article onClick={()=>onOpen(show.id)}><h3>{show.title}</h3><p>{show.venue}, {show.time}</p><button onClick={e=>{e.stopPropagation();onBook(show.id)}}>Book</button></article>',
      "const a=spy(),b=spy(),s=shows[1];m({show:s,onOpen:a,onBook:b});see('article h3',s.title);see('p',s.venue+', '+s.time);click(get('h3'));click('Book');eq(a.calls,[[s.id]]);eq(b.calls,[[s.id]])",
      "show:shows[0],onOpen:id=>log('Open',id),onBook:id=>log('Book',id)",
    ),
    t(
      'BookButton showtimeId,onBook',
      'Clicking Book now must send the showtimeId to onBook once per click and never during render.',
      '<button onClick={()=>onBook(showtimeId)}>Book now</button>',
      "const f=spy();m({showtimeId:'T2',onBook:f});eq(f.calls,[]);click('Book now');click('Book now');eq(f.calls,[['T2'],['T2']])",
      "showtimeId:'T0023',onBook:log",
    ),
  ),
  c(
    'Pure components',
    'Parda may render a ticket several times. Keep computations inside the render and take changing data, even the date, as input. Derive sequence numbers from an index so a second render of the same seats produces identical tickets.',
    "const numbers = seats.map((seat,i) => (i+1) + '. ' + seat)",
    t(
      'ShowPage show,venue,showtimes',
      'Compose an article from three named exports. ShowHeader({show}) renders title, tagline and language · certificate · minutes min. VenueInfo({venue}) and ShowtimeList({showtimes}) render sections headed Where and When. Match the venue and showtime lines in Test case.',
      '!export function ShowHeader({show:s}){return <header><h1>{s.title}</h1><p>{s.tagline}</p><p>{s.language} · {s.certificate} · {s.minutes} min</p></header>}export function VenueInfo({venue:v}){return <section><h2>Where</h2><p>{v.name}, {v.area}</p><p>Open since {v.opened} · {v.seats} seats</p></section>}export function ShowtimeList({showtimes}){return <section><h2>When</h2><ul>{showtimes.map(x=><li key={x.id}>{x.day}, {x.time}</li>)}</ul></section>}export default function ShowPage(props){return <article><ShowHeader {...props}/><VenueInfo {...props}/><ShowtimeList {...props}/></article>}',
      "const show=shows[1],showtimes=times.slice(0,2);m({show,venue,showtimes});see('article header h1',show.title);lines('header p',[show.tagline,'Marathi · UA 13+ · 151 min']);lines('section h2',['Where','When']);lines('section p',['Nilambari Cinema, Kothrud','Open since 1968 · 320 seats']);lines('li',showtimes.map(x=>x.day+', '+x.time));ok(unit.ShowHeader&&unit.VenueInfo&&unit.ShowtimeList,'Missing named component')",
      'show:shows[1],venue,showtimes:times.slice(3,6)',
    ),
    t(
      'format',
      'Export formatDuration(minutes) with h and min units, skipping zero parts. Export formatPrice(rupees) with ₹ and Indian grouping.',
      "!export function formatDuration(m){return [m>=60?Math.floor(m/60)+' h':'',m%60?m%60+' min':''].filter(Boolean).join(' ')}export function formatPrice(n){return '₹'+n.toLocaleString('en-IN')}",
      "eq([151,120,45].map(unit.formatDuration),['2 h 31 min','2 h','45 min']);eq([1200,120000].map(unit.formatPrice),['₹1,200','₹1,20,000'])",
      ':draw(<p>{unit.formatDuration(151)} · {unit.formatPrice(120000)}</p>)',
      {
        file: 'format.js',
        start: 'export function formatDuration(minutes){}\nexport function formatPrice(rupees){}',
      },
    ),
    t(
      'DiwaliCountdown today',
      'Calculate days until 8 November 2026 from the supplied ISO date. Use one paragraph for the four cases in Test case. Do not read the system clock.',
      "const d=(Date.parse('2026-11-08')-Date.parse(today))/86400000;return <p>{d>1?'Diwali in '+d+' days':d===1?'Diwali is tomorrow':d===0?'Happy Diwali!':'Diwali was on Sun 8 Nov'}</p>",
      "for(const [day,line] of [[6,'Diwali in 2 days'],[7,'Diwali is tomorrow'],[8,'Happy Diwali!'],[9,'Diwali was on Sun 8 Nov']]){m({today:'2026-11-0'+day});see('p',line)}",
      "today:'2026-11-06'",
    ),
    t(
      'Tickets seats',
      'Render a keyed ul of ticket lines like Ticket 1 of 3: seat P7. Number from one on every render.',
      '<ul>{seats.map((s,i)=><li key={s}>Ticket {i+1} of {seats.length}: seat {s}</li>)}</ul>',
      "for(let n=0;n<2;n++){m({seats:['A','B']});lines('ul li',['Ticket 1 of 2: seat A','Ticket 2 of 2: seat B'])}",
      "seats:['P7','P8','P9']",
    ),
  ),
]
