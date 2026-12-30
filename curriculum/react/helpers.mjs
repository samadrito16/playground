export const c = (title, lesson, example, ...tasks) => ({ title, lesson, example, tasks })
export const t = (signature, instructions, body, probe, props = '', opts = {}) => {
  const [name, fields] = signature.split(' ')
  const head = 'export default function ' + name + '(' + (fields ? '{' + fields + '}' : '') + ')'
  const code = body.startsWith('!')
    ? body.slice(1)
    : head + '{' + (body.startsWith('<') ? 'return ' + body : body) + '}'
  let setup = opts.setup || ''
  const imports = {
    react:
      'useState useEffect useMemo useRef useReducer useContext useCallback useActionState useOptimistic useId use memo startTransition createContext Suspense lazy Component',
    'react-dom': 'useFormStatus',
    'react-router-dom': 'Link Outlet Routes Route useParams useNavigate',
    './api':
      'getShow getShows getShowtimes getVenues getBookings getSeatsLeft searchShows bookSeats quickBook markInterested applyPromo getShowsPage',
    './parda': 'connect MemberContext',
  }
  for (const [lib, names] of Object.entries(imports)) {
    const needed = names
      .split(' ')
      .filter((x) => new RegExp('\\b' + x + '\\b').test(code + ' ' + setup))
    if (needed.length) setup = 'import {' + needed.join(',') + "} from '" + lib + "'\n" + setup
  }
  setup += '\n'
  const starter = setup + (opts.start || head + '{\n// Write your component here\nreturn null\n}')
  const preview = props.startsWith(':') ? props.slice(1) : 'm({' + props + '})'
  return {
    name,
    instructions,
    starter,
    solution: setup + code,
    probe,
    preview,
    expected: 'passed',
    forbidden: [],
    prediction: false,
    required: opts.required || [],
    filename: opts.file || name + '.jsx',
  }
}
