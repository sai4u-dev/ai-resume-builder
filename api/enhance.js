import { generateText } from 'ai'
import { createGroq } from '@ai-sdk/groq'
import { optionalAuth } from '../server/auth.js'
import { logActivity } from '../server/activity.js'
import { toObjectId } from '../server/resume.js'
import {
  ApiError,
  assertMethod,
  getBody,
  handleOptions,
  sendError,
  sendJson,
} from '../server/http.js'

const SYSTEM_PROMPT =
  "You are a senior resume writer and ATS specialist. You produce concise, truthful, high-impact resume copy. Never invent employers, degrees, dates, or metrics. Preserve the candidate's voice and facts. Return plain text only — no markdown fences, no commentary."

const INSTRUCTIONS = {
  improve:
    'Rewrite the text to be sharper, more confident, and recruiter-ready. Keep the same meaning, facts, and approximate length.',
  shorten:
    'Rewrite the text so it is noticeably more concise while preserving the strongest facts and impact. Aim for 40-60% of the original length.',
  expand:
    'Expand the text with specific, plausible detail that is consistent with the provided facts. Do not invent metrics. Keep it under 120 words.',
  bullets:
    'Rewrite the text as 3-5 resume bullet points, one per line. Start each with a strong action verb. Include measurable impact only where the original supports it. No bullet characters or markdown.',
  summary:
    'Write a compelling 2-3 sentence professional summary based on the provided facts. Lead with seniority and domain, then the strongest outcome.',
  keywords:
    'Extract the most relevant hard skills, tools, and domain keywords from the text or job description. Return a single comma-separated list only.',
}

function buildPrompt({ text, action, section, jobDescription }) {
  const instruction = INSTRUCTIONS[action] || INSTRUCTIONS.improve
  const parts = [instruction]

  if (section) parts.push(`Section: ${section}.`)
  if (jobDescription) {
    parts.push(
      `Target job description (use it to align wording and keywords, but do not fabricate experience):\n${String(jobDescription).slice(0, 4000)}`,
    )
  }
  parts.push(`Source text:\n"""${text}"""`)
  return parts.join('\n\n')
}

function getOptionalUserId(req) {
  const payload = optionalAuth(req)
  if (!payload?.sub) return null
  try {
    return toObjectId(payload.sub)
  } catch {
    return null
  }
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return
  if (!assertMethod(req, res, ['POST'])) return

  const userId = getOptionalUserId(req)

  try {
    const body = getBody(req)
    const text = typeof body.text === 'string' ? body.text.trim() : ''
    if (!text) throw new ApiError(422, 'text is required')
    if (text.length > 8000) throw new ApiError(422, 'text must be at most 8000 characters')

    const action = typeof body.action === 'string' ? body.action : 'improve'
    const section = typeof body.section === 'string' ? body.section : ''
    const jobDescription = typeof body.jobDescription === 'string' ? body.jobDescription : ''

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) throw new ApiError(500, 'GROQ_API_KEY is not configured')

    const groq = createGroq({ apiKey })
    const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'

    const { text: output } = await generateText({
      model: groq(model),
      system: SYSTEM_PROMPT,
      prompt: buildPrompt({ text, action, section, jobDescription }),
      temperature: 0.4,
    })

    const result = output?.trim()
    if (!result) throw new ApiError(502, 'AI returned an empty response')

    await logActivity({
      userId,
      type: 'ai',
      action: 'ai.enhance',
      req,
      details: {
        action,
        section,
        inputLength: text.length,
        outputLength: result.length,
        hasJobDescription: Boolean(jobDescription),
      },
    })

    return sendJson(res, 200, { data: { result } })
  } catch (error) {
    await logActivity({
      userId,
      type: 'ai',
      action: 'ai.enhance_failed',
      req,
      level: 'warn',
      details: { message: error?.message || 'AI request failed' },
    })
    if (error instanceof ApiError) return sendError(res, error)
    console.error('[ai] Groq request failed:', error)
    return sendError(res, new ApiError(502, 'AI request failed'))
  }
}
