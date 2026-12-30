export const cart = `const Context=createContext(null)
export function cartReducer(state,a){
 if(a.type==='clear')return {showtime:null,seats:[]}
 if(a.type!=='toggle')throw Error('Unknown action: '+a.type)
 const seats=state.showtime===a.showtime?state.seats:[]
 if(!seats.includes(a.seat)&&seats.length===6)return state
 return {showtime:a.showtime,seats:seats.includes(a.seat)?seats.filter(x=>x!==a.seat):[...seats,a.seat]}
}
export function useCart(){
 const cart=useContext(Context)
 if(!cart)throw Error('useCart must be used inside CartProvider')
 return cart
}
export default function CartProvider({children}){
 const [cart,d]=useReducer(cartReducer,{showtime:null,seats:[]})
 const toggle=(showtime,seat)=>d({type:'toggle',showtime,seat})
 return <Context value={{...cart,toggle,clear:()=>d({type:'clear'})}}>{children}</Context>
}`
export const list = `<article><h2>{data[0].title}</h2><p>{data[0].tagline}</p><ul>{data[1].map(t=>{
 const line=t.day+', '+t.time+' at '+t.venue
 return <li key={t.id}>{t.booked===t.seats?line+': sold out':<Link to={'/seats/'+t.id}>{line}</Link>}</li>
})}</ul></article>`
export const checkout = `const {showtimeId}=useParams(),{seats,showtime,clear}=useCart(),go=useNavigate()
 const [name,n]=useState(''),[phone,p]=useState('')
 const [error,action,pending]=useActionState(async(_,fd)=>{
 try{
 const x=await bookSeats({showtime:showtimeId,seats,name:fd.get('name'),phone:fd.get('phone')})
 clear();go('/tickets/'+x.id,{replace:true});return ''
 }catch(e){return e.message}
 },'')
 if(!seats.length||showtime!==showtimeId)return <><p>Your basket is empty.</p><Link to={'/seats/'+showtimeId}>Pick seats</Link></>
 return <form action={action}><h2>Checkout</h2><p>Seats: {seats.join(', ')}</p>
 <label>Name<input name="name" value={name} onChange={e=>n(e.target.value)}/></label>
 <label>Phone<input name="phone" value={phone} onChange={e=>p(e.target.value)}/></label>
 <button disabled={pending}>{pending?'Booking...':'Book '+seats.length+' seats'}</button>
 {error&&<p role="alert">{error}</p>}</form>`
export const routeProps = `draw(<MemoryRouter initialEntries={['/checkout/T0038']}><Routes><Route path='/checkout/:showtimeId' element={<C/>}/><Route path='/tickets/:id' element={<h2>Ticket</h2>}/></Routes></MemoryRouter>)`
export const flow = `<CartProvider><Routes><Route element={<Layout/>}>
 <Route index element={<ShowList/>}/>
 <Route path='shows/:id' element={<ShowPage/>}/>
 <Route path='seats/:showtimeId' element={<SeatsPage/>}/>
 <Route path='checkout/:showtimeId' element={<Checkout/>}/>
 <Route path='tickets/:id' element={<Ticket/>}/>
 <Route path='*' element={<NotFound/>}/>
 </Route></Routes></CartProvider>`
export function support(show, timer) {
  return (
    cart.replace('export default ', '') +
    `
import {shows} from './parda'
function Layout(){return <><header><h1>Parda</h1><Link to="/">Now showing</Link> · Basket ({useCart().seats.length})</header><main><Outlet/></main></>}
function ShowList(){return <ul>{shows.map(x=><li key={x.id}><Link to={'/shows/'+x.id}>{x.title}</Link></li>)}</ul>}
function ShowPage(){const {id}=useParams();${show}}
function SeatsPage(){
 const {showtimeId:id}=useParams(),cart=useCart()
 const a=cart.showtime===id?cart.seats:[]
 return <><h2>Pick seats</h2>
 {Array.from({length:12},(_,i)=>'E'+(i+1)).map(s=><button key={s} aria-pressed={a.includes(s)} onClick={()=>cart.toggle(id,s)}>{s}</button>)}
 {a.length>0&&<><HoldTimer seconds={600} onExpire={cart.clear}/><Link to={'/checkout/'+id}>Checkout</Link></>}</>
}
function HoldTimer({seconds,onExpire}){${timer}}
function Checkout(){${checkout}}
function Ticket(){return <h2>Ticket {useParams().id}</h2>}
function NotFound(){return <p>Not found</p>}
`
  )
}
