import engine from './engine.js?raw'
export interface Result {
  value?: string
  calls?: string
  logs: [string, string][]
  error?: string
}
export function run(
  code: string,
  probe: string,
  modules?: Record<string, string | undefined>,
  forbidden: string[] = [],
) {
  // No origin, storage, network access or parent DOM for student code.
  const frame = document.createElement('iframe')
  frame.hidden = true
  frame.setAttribute('sandbox', 'allow-scripts')
  const workerSource = `
 ${engine.replace('export ', '')}
 onunhandledrejection=e=>{e.preventDefault();postMessage({error:String(e.reason),logs:[]})}
 onmessage=async({data})=>{
   const url=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}))
   postMessage(await execute(data.code,data.probe,data.modules,url,data.forbidden))
 }`
  frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline' blob:;worker-src blob:"><script>
 onmessage=({data,source})=>{
   if(source!==parent)return
   const w=new Worker(URL.createObjectURL(new Blob([data.source],{type:'text/javascript'})))
   w.onmessage=e=>{parent.postMessage(e.data,'*');w.terminate()}
   w.onerror=e=>parent.postMessage({error:e.message||'Worker error',logs:[]},'*')
   w.postMessage(data)
 }
 </script>`
  let stop = () => {}
  const promise = new Promise<Result>((resolve) => {
    const finish = (result: Result) => {
      window.removeEventListener('message', listen)
      clearTimeout(timer)
      frame.remove()
      resolve(result)
    }
    const listen = (e: MessageEvent) => {
      if (e.source === frame.contentWindow) finish(e.data)
    }
    const timer = setTimeout(
      () =>
        finish({
          logs: [],
          error: 'Time limit exceeded. Check for an infinite loop or an unresolved promise.',
        }),
      4500,
    )
    stop = () => finish({ logs: [], error: 'Stopped.' })
    window.addEventListener('message', listen)
    frame.onload = () =>
      frame.contentWindow?.postMessage(
        { source: workerSource, code, probe, modules, forbidden },
        '*',
      )
    document.body.append(frame)
  })
  return { promise, stop }
}
