// Talks to the AI service. The API key stays here on the server and is
// never sent to the browser.
//
// AI_PROVIDER in .env picks the service: gemini (default), openai or anthropic.
// If the key for that provider is missing, the app runs in "demo" mode and
// returns example results, so it still works without a key.
import { plans } from '../data/plans.js'

const providers = {
  gemini: { keyName: 'GEMINI_API_KEY', modelName: 'GEMINI_MODEL', defaultModel: 'gemini-3.8-flash' },
  openai: { keyName: 'OPENAI_API_KEY', modelName: 'OPENAI_MODEL', defaultModel: 'gpt-5.6-luna' },
  anthropic: { keyName: 'ANTHROPIC_API_KEY', modelName: 'ANTHROPIC_MODEL', defaultModel: 'claude-haiku-5-5' },
}

// Which provider and model are in use, and whether a key is set.
export function aiStatus() {
  const provider = providers[process.env.AI_PROVIDER] ? process.env.AI_PROVIDER : 'gemini'
  const settings = providers[provider]
  const key = process.env[settings.keyName]
  return {
    provider,
    model: process.env[settings.modelName] || settings.defaultModel,
    key,
    connected: Boolean(key),
  }
}

// ---------------------------------------------------------------------------
// 1. Sending a request to each provider. Each function returns plain text.
// ---------------------------------------------------------------------------

// Gemini sometimes answers "high demand" (503) or "quota exceeded" (429).
// Then we wait a moment and try again, and if it is still busy we try the
// backup models listed in GEMINI_FALLBACK_MODELS in .env.
const BUSY_CODES = [429, 500, 503]
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
let lastModelUsed = null // so the report shows the model that really answered

async function askGeminiModel({ key, model, system, messages, image, json }) {
  const contents = messages.map((message, index) => {
    const parts = [{ text: message.text }]
    // Attach the screenshot to the first message.
    if (image && index === 0) parts.push({ inline_data: { mime_type: image.mimeType, data: image.base64 } })
    return { role: message.role === 'assistant' ? 'model' : 'user', parts }
  })

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { temperature: 0.3, ...(json ? { responseMimeType: 'application/json' } : {}) },
      }),
    }
  )
  const data = await response.json()
  if (!response.ok) {
    const error = new Error(data.error?.message || `Gemini error ${response.status}`)
    error.status = response.status
    throw error
  }
  return data.candidates?.[0]?.content?.parts?.map(part => part.text).join('') ?? ''
}

async function askGemini(options) {
  const fallbacks = (process.env.GEMINI_FALLBACK_MODELS || 'gemini-3.1-flash-lite,gemini-3.5-flash,gemini-3.6-flash,gemini-2.5-flash')
    .split(',')
    .map(name => name.trim())
    .filter(name => name && name !== options.model)
  const models = [options.model, ...fallbacks]

  let lastError
  for (const model of models) {
    // Two tries per model, 2 seconds apart.
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const text = await askGeminiModel({ ...options, model })
        lastModelUsed = model
        if (model !== options.model) console.log(`Gemini: ${options.model} was busy, used ${model} instead`)
        return text
      } catch (error) {
        lastError = error
        // A backup model that doesn't exist (404): skip it and try the next one.
        if (error.status === 404 && model !== options.model) {
          console.log(`Gemini ${model} not found, skipping it`)
          break
        }
        if (!BUSY_CODES.includes(error.status)) throw error // e.g. wrong API key: don't retry
        console.log(`Gemini ${model} busy (${error.status}), attempt ${attempt}`)
        if (attempt === 1) await wait(2000)
      }
    }
  }
  throw new Error(`Gemini is very busy right now. Please try again in a minute. (${lastError.message})`)
}

async function askOpenAI({ key, model, system, messages, image, json }) {
  const chat = messages.map((message, index) => {
    if (image && index === 0) {
      return {
        role: 'user',
        content: [
          { type: 'text', text: message.text },
          { type: 'image_url', image_url: { url: `data:${image.mimeType};base64,${image.base64}` } },
        ],
      }
    }
    return { role: message.role, content: message.text }
  })

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: system }, ...chat],
      ...(json ? { response_format: { type: 'json_object' } } : {}),
    }),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error?.message || `OpenAI error ${response.status}`)
  return data.choices?.[0]?.message?.content ?? ''
}

async function askAnthropic({ key, model, system, messages, image }) {
  const chat = messages.map((message, index) => {
    if (image && index === 0) {
      return {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: image.mimeType, data: image.base64 } },
          { type: 'text', text: message.text },
        ],
      }
    }
    return { role: message.role, content: message.text }
  })

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model, max_tokens: 2000, system, messages: chat }),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error?.message || `Anthropic error ${response.status}`)
  return data.content?.map(part => part.text ?? '').join('') ?? ''
}

const senders = { gemini: askGemini, openai: askOpenAI, anthropic: askAnthropic }

function askAI(options) {
  const status = aiStatus()
  return senders[status.provider]({ ...options, key: status.key, model: status.model })
}

// ---------------------------------------------------------------------------
// 2. Screenshot analysis
// ---------------------------------------------------------------------------

const ANALYSIS_PROMPT = `You are a senior UI/UX designer reviewing a screenshot of a website.
Return ONLY a JSON object in exactly this shape:
{
  "siteName": "short name of the website, or 'Uploaded design'",
  "summary": "two sentences about the design overall",
  "scores": { "layout": 0-100, "typography": 0-100, "color": 0-100, "spacing": 0-100, "accessibility": 0-100 },
  "issues": [
    {
      "title": "short title",
      "category": "layout | typography | color | spacing | accessibility",
      "severity": "critical | high | medium | low",
      "explanation": "what is wrong, in one or two plain sentences",
      "fix": "how to fix it, in one or two plain sentences",
      "text": "the exact words written inside the box, or an empty string",
      "box": { "x": 0-100, "y": 0-100, "w": 0-100, "h": 0-100 }
    }
  ],
  "colorPairs": [
    { "label": "e.g. Body text", "text": "#RRGGBB", "background": "#RRGGBB" }
  ]
}
Rules:
- 3 to 8 issues, most important first. Only report problems you can actually see.
- "box" is where the problem is, in percent of the image width and height (x, y = top-left corner). Make it tight around the element.
- colorPairs: 2 to 6 of the main text colours with the background they sit on, as exact hex colours sampled from the image.
- Use simple English a student can understand.`

const categories = ['layout', 'typography', 'color', 'spacing', 'accessibility']
const severities = ['critical', 'high', 'medium', 'low']
const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0))
const isHex = value => /^#[0-9a-f]{6}$/i.test(value)

// The AI's answer is checked and cleaned so bad values never reach the database.
function cleanAnalysis(raw) {
  const text = raw.replace(/^```(?:json)?\s*|\s*```$/g, '')
  const data = JSON.parse(text)

  const scores = Object.fromEntries(categories.map(name => [name, Math.round(clamp(data.scores?.[name], 0, 100))]))

  const issues = (Array.isArray(data.issues) ? data.issues : []).slice(0, 8).map((issue, index) => {
    const x = clamp(issue.box?.x, 0, 98)
    const y = clamp(issue.box?.y, 0, 98)
    return {
      id: index + 1,
      title: String(issue.title || 'Design issue').slice(0, 80),
      category: categories.includes(issue.category) ? issue.category : 'layout',
      severity: severities.includes(issue.severity) ? issue.severity : 'medium',
      explanation: String(issue.explanation || '').slice(0, 400),
      fix: String(issue.fix || '').slice(0, 400),
      text: String(issue.text || '').slice(0, 200), // words inside the box (used by the Fix editor)
      box: { x, y, w: clamp(issue.box?.w, 2, 100 - x), h: clamp(issue.box?.h, 2, 100 - y) },
    }
  })

  const colorPairs = (Array.isArray(data.colorPairs) ? data.colorPairs : [])
    .filter(pair => isHex(pair.text) && isHex(pair.background))
    .slice(0, 6)
    .map((pair, index) => ({
      id: `pair-${index + 1}`,
      label: String(pair.label || `Text ${index + 1}`).slice(0, 40),
      text: pair.text.toUpperCase(),
      background: pair.background.toUpperCase(),
    }))

  if (issues.length === 0) throw new Error('The AI did not return any issues.')

  return {
    siteName: String(data.siteName || 'Uploaded design').slice(0, 60),
    summary: String(data.summary || '').slice(0, 500),
    scores,
    issues,
    colorPairs,
  }
}

// Example result used when no API key is set (demo mode).
function demoAnalysis() {
  return {
    siteName: 'Uploaded design',
    summary: 'Demo result: add an AI API key on the server to get a real review of your screenshot.',
    scores: { layout: 78, typography: 66, color: 71, spacing: 80, accessibility: 62 },
    issues: [
      { id: 1, title: 'Low text contrast', category: 'accessibility', severity: 'critical', explanation: 'Some text is too faint against its background.', fix: 'Darken the text until the contrast ratio is at least 4.5:1.', box: { x: 10, y: 38, w: 45, h: 8 } },
      { id: 2, title: 'Weak heading hierarchy', category: 'typography', severity: 'medium', explanation: 'The heading and body text look almost the same size.', fix: 'Make the main heading about twice the size of body text.', box: { x: 10, y: 20, w: 55, h: 12 } },
      { id: 3, title: 'Tight spacing between cards', category: 'spacing', severity: 'low', explanation: 'Cards are closer together than the space inside them.', fix: 'Increase the gap between cards to at least 24px.', box: { x: 55, y: 68, w: 38, h: 20 } },
    ],
    colorPairs: [],
  }
}

// imageDataUrl looks like "data:image/png;base64,AAAA..."
export async function analyzeScreenshot(imageDataUrl) {
  const status = aiStatus()
  if (!status.connected) {
    return { ...demoAnalysis(), analyzedBy: 'demo', model: '' }
  }

  const match = imageDataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/)
  if (!match) throw new Error('The screenshot must be a PNG, JPG or WebP image.')

  lastModelUsed = null
  const raw = await askAI({
    system: 'You are a helpful UI/UX design reviewer. Answer only with valid JSON.',
    messages: [{ role: 'user', text: ANALYSIS_PROMPT }],
    image: { mimeType: match[1], base64: match[2] },
    json: true,
  })

  return { ...cleanAnalysis(raw), analyzedBy: status.provider, model: lastModelUsed ?? status.model }
}

// ---------------------------------------------------------------------------
// 3. Pricing chatbot
// ---------------------------------------------------------------------------

function pricingFacts() {
  return Object.entries(plans)
    .map(([id, plan]) => {
      const limit = plan.limit === null ? 'unlimited analyses' : `${plan.limit} analyses per month`
      return `- ${plan.name} (${id}): $${plan.monthly} per month, or $${plan.yearly} per year. ${limit}.`
    })
    .join('\n')
}

const CHAT_RULES = `You are the friendly pricing assistant for PixelJudge, an app that reviews website designs from screenshots.
Plans:
${'{FACTS}'}
Extra facts:
- Pro adds PDF export, share links, priority analysis and email support. Agency adds 5 team seats, white-label PDF reports and client folders.
- Every plan includes the design score, colour/typography/spacing checks and the before-and-after redesign preview.
- Upgrades start immediately. Cancelling keeps the paid plan until the end of the billing period, then moves to Free.
- Analyses reset on the 1st of each month and do not roll over.
Rules: answer only questions about PixelJudge plans, prices, billing and features. Keep answers under 80 words.
If you don't know, say so and suggest the Help & messages page. Never invent discounts or features.`

// Simple answers used when no API key is set.
function demoChatAnswer(question) {
  const q = question.toLowerCase()
  if (q.includes('year')) return `Yearly is the cheapest way to pay: Pro is $${plans.pro.yearly}/year and Agency is $${plans.agency.yearly}/year. (Demo answer: no AI key is set yet.)`
  if (q.includes('agency') || q.includes('team')) return `Agency is $${plans.agency.monthly}/month or $${plans.agency.yearly}/year, with unlimited analyses and 5 team seats. (Demo answer: no AI key is set yet.)`
  if (q.includes('pro')) return `Pro is $${plans.pro.monthly}/month or $${plans.pro.yearly}/year, with ${plans.pro.limit} analyses a month. (Demo answer: no AI key is set yet.)`
  if (q.includes('cancel')) return 'You can cancel any time in Account → Plan and usage. You keep your paid plan until the end of the period. (Demo answer: no AI key is set yet.)'
  if (q.includes('free')) return `The Free plan costs $0 and includes ${plans.free.limit} analyses a month. (Demo answer: no AI key is set yet.)`
  return 'I can help with plans, prices and billing. Try asking "What does Pro include?" (Demo answer: no AI key is set yet.)'
}

// history: [{ role: 'user' | 'assistant', text }]
export async function pricingChat(history) {
  const status = aiStatus()
  const last = history.at(-1)?.text ?? ''
  if (!status.connected) return { reply: demoChatAnswer(last), analyzedBy: 'demo' }

  // Keep the last 10 messages. AI services need the conversation to start
  // with a user message, so drop the assistant's greeting at the start.
  const messages = history.slice(-10)
  while (messages[0]?.role === 'assistant') messages.shift()

  const reply = await askAI({
    system: CHAT_RULES.replace('{FACTS}', pricingFacts()),
    messages,
    json: false,
  })
  return { reply: reply.trim(), analyzedBy: status.provider }
}
