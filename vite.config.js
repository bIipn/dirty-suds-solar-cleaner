import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Lets `npm run dev` answer POST /api/book with the same code Vercel runs in production.
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/book', async (req, res) => {
        let raw = ''
        for await (const chunk of req) raw += chunk
        const { default: handler } = await server.ssrLoadModule('/api/book.js')
        const vreq = { method: req.method, headers: req.headers, body: raw ? JSON.parse(raw) : {}, socket: req.socket }
        const vres = {
          statusCode: 200,
          status(code) { this.statusCode = code; return this },
          json(obj) { res.statusCode = this.statusCode; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)) },
          setHeader: (k, v) => res.setHeader(k, v),
        }
        await handler(vreq, vres)
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), localApi(), mode === 'single' && viteSingleFile()].filter(Boolean),
  build: mode === 'single'
    ? { outDir: 'dist-single', assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 5000 }
    : { chunkSizeWarningLimit: 1600 },
}))
