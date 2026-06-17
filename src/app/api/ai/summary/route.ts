import { NextResponse } from 'next/server'
import { getGeminiModel } from '@/lib/gemini'
import { createServiceClient } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import type { LeadRow, CallLogRow } from '@/types/database'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const authSupabase = await createClient()
  const {
    data: { user },
  } = await authSupabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  try {
    const { leadId } = await request.json()
    if (!leadId) {
      return NextResponse.json({ error: 'leadId required' }, { status: 400 })
    }

    const supabase = createServiceClient()

    const [{ data: leadRaw }, { data: callLogsRaw }] = await Promise.all([
      supabase.from('leads').select('name, status, party_size').eq('id', leadId).single(),
      supabase
        .from('call_logs')
        .select('summary, duration_minutes, called_at')
        .eq('lead_id', leadId)
        .order('called_at', { ascending: true }),
    ])

    if (!leadRaw) {
      return NextResponse.json({ error: 'lead not found' }, { status: 404 })
    }

    const lead = leadRaw as Pick<LeadRow, 'name' | 'status' | 'party_size'>
    const callLogs = (callLogsRaw ?? []) as Pick<CallLogRow, 'summary' | 'duration_minutes' | 'called_at'>[]

    if (callLogs.length === 0) {
      return NextResponse.json({ error: 'no call logs to summarise' }, { status: 400 })
    }

    const logsText = callLogs
      .map(
        (log, i) =>
          `Call ${i + 1} (${new Date(log.called_at).toLocaleDateString('en-IN')}, ${log.duration_minutes ?? '?'} min):\n${log.summary}`
      )
      .join('\n\n')

    const prompt = `You are a sales analyst. Summarise the following call logs for a sales lead.

Lead: ${lead.name}, party size ${lead.party_size}, current status: ${lead.status}

Call logs:
${logsText}

Write a concise internal summary (3-5 sentences) covering:
1. Key points discussed
2. Lead's interest level and concerns
3. Agreed next steps (if any)

Plain text, no bullet points, no markdown. Professional but conversational tone. No em-dashes. No exclamation marks.`

    const model = getGeminiModel()
    const result = await model.generateContent(prompt)
    const summary = result.response.text()

    return NextResponse.json({ summary })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('POST /api/ai/summary error:', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
