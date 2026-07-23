/**
 * AI abstraction layer
 * Supports: OpenAI, Anthropic (Claude), self-hosted via Ollama API
 * Priority: self-hosted → Anthropic → OpenAI → error
 */

interface AIResponse {
  text: string
  model: string
  provider: string
}

export async function callAI(prompt: string, systemPrompt?: string): Promise<AIResponse> {
  // Try self-hosted first (Ollama compatible)
  if (process.env.SELF_HOSTED_LLM_URL) {
    try {
      return await callOllama(prompt, systemPrompt)
    } catch (e) {
      console.warn('Self-hosted LLM failed, falling back:', e)
    }
  }

  // Try Anthropic
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      return await callAnthropic(prompt, systemPrompt)
    } catch (e) {
      console.warn('Anthropic failed, falling back:', e)
    }
  }

  // Try OpenAI
  if (process.env.OPENAI_API_KEY) {
    return await callOpenAI(prompt, systemPrompt)
  }

  throw new Error('No AI provider configured. Set SELF_HOSTED_LLM_URL, ANTHROPIC_API_KEY, or OPENAI_API_KEY.')
}

async function callOllama(prompt: string, system?: string): Promise<AIResponse> {
  const baseUrl = process.env.SELF_HOSTED_LLM_URL!.replace(/\/$/, '')
  const model = process.env.SELF_HOSTED_LLM_MODEL || 'gemma3:12b'

  const res = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      prompt: system ? `${system}\n\n${prompt}` : prompt,
      stream: false
    }),
    signal: AbortSignal.timeout(120000)
  })

  if (!res.ok) throw new Error(`Ollama error: ${res.status}`)
  const data = await res.json()
  return { text: data.response, model, provider: 'self-hosted' }
}

async function callAnthropic(prompt: string, system?: string): Promise<AIResponse> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: system || 'You are a compliance and information security expert.',
      messages: [{ role: 'user', content: prompt }]
    })
  })
  if (!res.ok) throw new Error(`Anthropic error: ${res.status}`)
  const data = await res.json()
  return { text: data.content[0].text, model: 'claude-sonnet-4', provider: 'anthropic' }
}

async function callOpenAI(prompt: string, system?: string): Promise<AIResponse> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: system || 'You are a compliance and information security expert.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 4096
    })
  })
  if (!res.ok) throw new Error(`OpenAI error: ${res.status}`)
  const data = await res.json()
  return { text: data.choices[0].message.content, model: 'gpt-4o', provider: 'openai' }
}
