// Vercel serverless function: proxies chat requests to Groq so the API key
// stays on the server and never ships in the client bundle.

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'
const MAX_CHARS = 60000

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'GROQ_API_KEY is not configured on the server.' })
  }

  const { systemPrompt, userContent } = req.body ?? {}
  if (typeof systemPrompt !== 'string' || typeof userContent !== 'string') {
    return res.status(400).json({ error: 'systemPrompt and userContent must be strings.' })
  }
  if (systemPrompt.length + userContent.length > MAX_CHARS) {
    return res.status(413).json({ error: `Content too long (max ${MAX_CHARS} characters).` })
  }

  try {
    const groqRes = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userContent },
        ],
        temperature: 0.7,
        max_tokens: 2048,
      }),
    })

    if (!groqRes.ok) {
      const err = await groqRes.text()
      return res.status(groqRes.status).json({ error: `Groq API error ${groqRes.status}: ${err}` })
    }

    const data = await groqRes.json()
    return res.status(200).json({ content: data.choices[0].message.content })
  } catch (e) {
    return res.status(502).json({ error: `Failed to reach Groq: ${e.message}` })
  }
}
