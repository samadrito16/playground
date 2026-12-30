import { transform } from '@babel/standalone'
import runtime from 'virtual:preview'
import type { Task } from './lab'
import previewStyle from './sandbox/preview.css?raw'
import type { Result } from './runner'

function compile(source: string, required: string[] = []) {
  const used = new Set<string>()
  const guard = ({ types }: any) => ({
    visitor: {
      CallExpression({ node }: any) {
        const fn = node.callee
        used.add(fn.type === 'MemberExpression' ? fn.property.name : fn.name)
      },
      JSXAttribute({ node }: any) {
        if (node.name.name === 'key') used.add('key')
      },
      JSXOpeningElement({ node }: any) {
        if ((node.name.property ?? node.name).name === 'Suspense') used.add('Suspense')
      },
      Loop(path: any) {
        path.ensureBlock()
        path.node.body.body.unshift(
          types.expressionStatement(types.callExpression(types.identifier('__budget'), [])),
        )
      },
    },
  })
  const compiled = transform(source, {
    filename: 'exercise.jsx',
    presets: [['react', { runtime: 'classic' }]],
    plugins: [guard, 'transform-modules-commonjs'],
  }).code!
  for (const name of required) if (!used.has(name)) throw Error('Remember to use ' + name)
  return compiled
}

export function runReact(
  code: string,
  task: Task,
  preview?: HTMLElement,
  notify?: (s: string) => void,
) {
  const frame = document.createElement('iframe')
  frame.setAttribute('sandbox', 'allow-scripts allow-forms')
  frame.title = 'React preview'
  if (!preview) {
    frame.style.cssText = 'position:fixed;left:-2000px;top:0;width:500px;height:400px'
    frame.tabIndex = -1
    frame.setAttribute('aria-hidden', 'true')
  }
  const logs: Result['logs'] = []
  let stop = () => {}
  const promise = new Promise<Result>((resolve) => {
    let timer: number
    function dispose() {
      window.clearTimeout(timer)
      window.removeEventListener('message', listen)
      frame.remove()
    }
    function fail(error: string) {
      dispose()
      notify?.(error)
      resolve({ logs, error })
    }
    function listen(e: MessageEvent) {
      if (e.source !== frame.contentWindow || !e.data) return
      const { error, ready, passed, log } = e.data
      if (typeof log === 'string') {
        if (logs.length < 100) logs.push(['log', log])
        notify?.(log)
        return
      }
      if (error) return fail(String(error))
      if (preview && ready) {
        window.clearTimeout(timer)
        resolve({ logs })
        return
      }
      if (!preview && passed) {
        dispose()
        resolve({ logs, value: 'passed', calls: String(passed) })
      }
    }
    stop = () => {
      dispose()
      resolve({ logs, error: 'Stopped.' })
    }
    try {
      const modules = Object.fromEntries(
        Object.entries(task.modules ?? {}).map(([name, v]) => [name, compile(v!)]),
      )
      const source = compile(code, preview ? [] : task.required)
      const scenario = compile(
        'window.scenario=async function(){' + (preview ? task.preview : task.probe) + '\n}',
      )
      window.addEventListener('message', listen)
      frame.onload = () =>
        frame.contentWindow?.postMessage({ code: source, modules, scenario, check: !preview }, '*')
      frame.srcdoc =
        "<meta charset=\"utf-8\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none';script-src 'unsafe-inline' blob:;style-src 'unsafe-inline';img-src data: blob:;form-action 'none'\"><title>Parda</title><style>" +
        previewStyle +
        '</style><div id="stage"></div><script>' +
        runtime.replaceAll('</script', '<\\/script') +
        '</script>'
      timer = window.setTimeout(
        () => fail('Preview timed out. Check for a pending request or infinite loop.'),
        6000,
      )
      if (preview) preview.replaceChildren(frame)
      else document.body.append(frame)
    } catch (e) {
      fail(String(e))
    }
  })
  return { promise, stop }
}
