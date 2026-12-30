export const timer =
  'const [n,set]=useState(seconds);useEffect(()=>{if(n<=0)return;const id=setTimeout(()=>set(n-1),1000);return ()=>clearTimeout(id)},[n]);'
export const time = "Math.floor(n/60)+':'+String(n%60).padStart(2,'0')"
export const load = (request, dependencies, loading, render, retry = false) =>
  "const [data,set]=useState(null),[error,fail]=useState(''),[rev,reload]=useState(0);useEffect(()=>{let active=true;set(null);fail('');" +
  request +
  '.then(x=>{if(active)set(x)},e=>{if(active)fail(e.message)});return ()=>{active=false}},[' +
  [dependencies, 'rev'].filter(Boolean).join(',') +
  "]);if(error)return <><p role='alert'>{error}</p>" +
  (retry ? '<button onClick={()=>reload(rev+1)}>Retry</button>' : '') +
  '</>;if(data===null)return <p>' +
  loading +
  '</p>;return ' +
  render
export const footer = 'Parda, Pune. Write to help@parda.example.'
export const account =
  "function AccountMenu(){const member=useContext(MemberContext);return member?<><p>Hi, {member.name.split(' ')[0]}</p><a href='#tickets'>My tickets</a></>:<button>Sign in</button>}"
export const bookFields =
  "<label>Name<input name='name' value={name} onChange={e=>n(e.target.value)}/></label><label>Phone<input name='phone' value={phone} onChange={e=>p(e.target.value)}/></label><button disabled={pending}>{pending?'Booking...':'Book '+seats.length+' seats'}</button>"
export const bookingInputs = "const [name,n]=useState(''),[phone,p]=useState('');"
export const seat =
  'const Seat=memo(function Seat({seat,picked,onPick}){return <button disabled={seat.taken} aria-pressed={picked} onClick={()=>onPick(seat.id)}>{seat.id}</button>})'
export const reducer =
  "function cartReducer(cart,a){if(a.type==='remove')return cart.filter(x=>x.id!==a.id);if(a.type==='add'){const v=a.item;return cart.some(x=>x.id===v.id)?cart.map(x=>x.id===v.id?{...x,qty:x.qty+1}:x):[...cart,{...v,qty:1}]}return cart}"
