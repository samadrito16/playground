export const c = (title, lesson, example, ...tasks) => ({ title, lesson, example, tasks })
// '@' in a probe calls the target. A statement probe starts with ':'.
export function t(signature, instructions, body, probe, prefix = '', starter = '') {
  const name = signature.split('(')[0]
  const fn = signature.includes('(')
  const full = body.startsWith('!')
  const solution = full
    ? body.slice(1)
    : fn
      ? 'function ' + signature + (body.startsWith('{') ? body : '{ return ' + body + ' }')
      : 'const ' + signature + ' = ' + body
  return {
    name,
    instructions,
    starter:
      prefix +
      '\n' +
      (starter ||
        (fn
          ? 'function ' + signature + ' {\n  // Your code here\n}'
          : 'const ' + signature + ' = undefined')),
    solution: prefix + '\n' + solution,
    probe: probe.replaceAll('@', name).replaceAll('§', '@'),
  }
}
export function p(name, expressions, answer, object = false) {
  const labels = expressions
    .map((x, i) => '// ' + (object ? 'abcdef'[i] : i + 1) + ') ' + x)
    .join('\n')
  return t(
    name,
    object
      ? 'Predict each result as a string under the matching letter. Use the error name if it throws.'
      : 'Predict the results in order as an array. Keep each value’s original type.',
    answer,
    '@',
    labels,
    'const ' + name + ' = ' + (object ? '{}' : '[]'),
  )
}
export const cls = (name, instructions, body, probe, prefix = '') =>
  t(
    name,
    instructions,
    '!class ' + name + (body.startsWith('extends') ? ' ' + body : '{' + body + '}'),
    probe,
    prefix,
    'class ' + name + ' {\n  // Your code here\n}',
  )
export const staff =
  "class Staff {constructor(name,role){this.name=name;this.role=role}describe(){return this.name+' ('+this.role+')'}}"
export const menuSource =
  "const prices={'Masala chai':40,'Bun maska':35,'Cutting chai':25};export function priceOf(name){return prices[name]}export default function formatRupees(n){return '₹'+n.toLocaleString('en-IN')}"
export const mod = (task, source = menuSource, name = 'menu.js') => ({
  ...task,
  modules: { [name]: source },
})
export const orderError =
  "class OrderError extends Error{constructor(message,{code='ORDER_FAILED',cause}={}){super(message,{cause});this.name='OrderError';this.code=code}}"
export const stockError =
  "class OutOfStockError extends OrderError{constructor(item){super(item+' is out of stock',{code:'OUT_OF_STOCK'});this.name='OutOfStockError';this.item=item}}"
export const perm = 'const PERMS={DELIVER:1,COLLECT_CASH:2,NIGHT_SHIFT:4,TRAIN_RIDERS:8}'
export const predict = (name, snippet, ans) =>
  t(
    name,
    'Predict the logged values as an array in order. The snippet runs in a strict ES module.',
    ans,
    '@',
    snippet
      .split('\n')
      .map((x) => '// ' + x)
      .join('\n'),
    'const ' + name + ' = []',
  )
