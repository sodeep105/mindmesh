import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import groqHandler from './api/groq.js'

// Serves /api/groq during `npm run dev` with the same handler Vercel uses in production.
function devApi(env) {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use('/api/groq', async (req, res) => {
        process.env.GROQ_API_KEY ??= env.GROQ_API_KEY
        let raw = ''
        for await (const chunk of req) raw += chunk
        try { req.body = raw ? JSON.parse(raw) : {} } catch { req.body = {} }
        res.status = code => { res.statusCode = code; return res }
        res.json = obj => {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(obj))
          return res
        }
        await groqHandler(req, res)
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), devApi(env)],
  }
})
