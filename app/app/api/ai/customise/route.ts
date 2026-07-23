import { NextRequest, NextResponse } from 'next/server'
import { can } from '@prvis/pbac'
import { getSessionFromReq } from '@/lib/session'
import { callAI } from '@/lib/ai'

export async function POST(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { userId, orgId } = session as any
  const allowed = await can(userId, orgId || '', 'grc', 'write', 'questionnaire')
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { currentContent, instruction, language, templateId, sectionIndex } = await req.json()

  const system = `You are a compliance documentation specialist. You customise compliance templates based on user instructions. Return ONLY the updated document section content — no preamble, no explanation, no markdown formatting. Preserve the original structure and formatting style. Output in language: ${language || 'en'}.`

  const prompt = `Original section content:\n\n${currentContent}\n\nCustomisation instruction: ${instruction}\n\nReturn the updated section content only.`

  try {
    const result = await callAI(prompt, system)
    return NextResponse.json({ content: result.text, model: result.model, provider: result.provider })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
