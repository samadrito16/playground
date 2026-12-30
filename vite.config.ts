import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { buildSync } from 'esbuild'

// Bundle the preview separately. It runs entirely inside an opaque-origin iframe.
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'local-react-preview',
      resolveId(id) {
        if (id === 'virtual:preview') return '\0virtual:preview'
      },
      load(id) {
        if (id !== '\0virtual:preview') return
        const result = buildSync({
          entryPoints: ['src/sandbox/runtime.jsx'],
          bundle: true,
          write: false,
          minify: true,
          metafile: true,
          define: { 'process.env.NODE_ENV': '"production"' },
        })
        for (const input of Object.keys(result.metafile.inputs))
          if (input.startsWith('src')) this.addWatchFile(process.cwd() + '/' + input)
        return 'export default ' + JSON.stringify(result.outputFiles[0].text)
      },
    },
  ],
})
