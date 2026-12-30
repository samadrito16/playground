export const router =
  'function openAt(path){draw(<MemoryRouter initialEntries={[path]}><C/></MemoryRouter>)}'
export const pages = `function Layout(){return <><header>Parda</header><Outlet/></>}
function ShowList(){return <Link to="/shows/S02">Pune 52</Link>}
function ShowPage(){return <h2>Show {useParams().id}</h2>}
function Ticket(){return <h2>Ticket {useParams().id}</h2>}
function Help(){return <h2>Help</h2>}
function NotFound(){return <h2>Not found</h2>}`
export const showPageTest =
  "function page(id){draw(<MemoryRouter initialEntries={['/shows/'+id]}><Routes><Route path='/shows/:id' element={<C/>}/></Routes></MemoryRouter>)}"
export const fill =
  "type('[name=name]','Ira');type('[name=phone]','1234567890');submit();await wait(40);"
export const routeBook =
  "function History(){const back=useNavigate();return <button onClick={()=>back(-1)}>Back</button>}draw(<MemoryRouter initialEntries={['/','/book']} initialIndex={1}><History/><Routes><Route path='/' element={<h2>Home</h2>}/><Route path='/book' element={<C showtimeId='T2' count={2}/>}/><Route path='/bookings/:id' element={<h2>Ticket</h2>}/></Routes></MemoryRouter>);"
export const seatSlot =
  'function loadSeatMap(){return new Promise(resolve=>setTimeout(()=>resolve({default:()=> <h2>Seat map</h2>}),450))}'
