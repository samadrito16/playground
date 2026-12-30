import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/jetbrains-mono'
import './style.css'

const LabReader = lazy(() => import('./LabReader'))

function Root() {
  return (
    <Suspense fallback={<div className="loading">Opening reader…</div>}>
      <LabReader />
    </Suspense>
  )
}

createRoot(document.getElementById('root')!).render(<Root />)
