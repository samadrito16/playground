// Shared by the curriculum compiler and the isolated browser worker.
export async function execute(code, probe, modules, makeURL, forbidden = []) {
  const logs = [],
    calls = [],
    counts = new Map(),
    timers = new Map()
  const format = (x, seen = new Set()) => {
    if (typeof x === 'string') return JSON.stringify(x)
    if (typeof x === 'bigint') return x + 'n'
    if (Object.is(x, -0)) return '-0'
    if (x === null || typeof x !== 'object') return String(x)
    if (seen.has(x)) return '[circular]'
    seen.add(x)
    const child = (v) => format(v, new Set(seen))
    if (Array.isArray(x)) return '[' + Array.from(x, child).join(', ') + ']'
    if (x instanceof Map || x instanceof Set) return x.constructor.name + child([...x])
    if (x instanceof Error) return String(x)
    if (x instanceof Date) return x.toISOString()
    return (
      '{' +
      Array.from(Object.keys(x).sort(), (k) => JSON.stringify(k) + ': ' + child(x[k])).join(', ') +
      '}'
    )
  }
  const output = {}
  for (const method of [
    'log',
    'warn',
    'error',
    'info',
    'debug',
    'table',
    'count',
    'time',
    'timeEnd',
    'dir',
  ]) {
    output[method] = (...args) => {
      if (logs.length >= 200) return
      const [key = 'default'] = args
      calls.push([method, ...args])
      let line = Array.from(args, (a) => (typeof a === 'string' ? a : format(a))).join(' ')
      if (method === 'count') {
        counts.set(key, (counts.get(key) || 0) + 1)
        line = key + ': ' + counts.get(key)
      }
      if (method === 'time') {
        timers.set(key, performance.now())
        return
      }
      if (method === 'timeEnd')
        line = key + ': ' + (performance.now() - timers.get(key)).toFixed(2) + ' ms'
      logs.push([method, line.slice(0, 3000)])
    }
  }
  const original = globalThis.console
  try {
    globalThis.console = output
    for (const path of forbidden) {
      const parts = path.split('.')
      const name = parts.pop()
      let obj = globalThis
      for (const k of parts) obj = obj[k]
      obj[name] = () => {
        throw Error('Implement this without ' + path)
      }
    }
    for (const [name, source] of Object.entries(modules || {})) {
      const url = makeURL(source)
      code = code.replaceAll('./' + name, url)
      probe = probe.replaceAll('./' + name, url)
    }
    const expression = probe.startsWith(':') ? probe.slice(1) : 'return [' + probe + ']'
    const file = await import(
      /* @vite-ignore */ makeURL(
        code + '\n;export async function __check__(__module){' + expression + '\n}',
      )
    )
    const result = await file.__check__(file)
    return { value: format(result).slice(0, 12000), calls: format(calls).slice(0, 12000), logs }
  } catch (e) {
    return { error: String(e), logs }
  } finally {
    globalThis.console = original
  }
}
