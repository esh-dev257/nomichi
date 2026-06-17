import { NextResponse } from 'next/server'
import { getGeminiModel } from '@/lib/gemini'
import { createServiceClient } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import type { LeadRow, TripRow } from '@/types/database'

export const runtime = 'nodejs'

type LeadWithTrip = LeadRow & {
  trip: Pick<TripRow, 'title' | 'destination' | 'departure_date' | 'price_per_person' | 'duration_days'> | null
}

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
    const { data: leadRaw } = await supabase
      .from('leads')
      .select('*, trip:trips(title, destination, departure_date, price_per_person, duration_days)')
      .eq('id', leadId)
      .single()

    if (!leadRaw) {
      return NextResponse.json({ error: 'lead not found' }, { status: 404 })
    }

    const lead = leadRaw as unknown as LeadWithTrip

    const tripInfo = lead.trip
      ? `Trip: ${lead.trip.title} to ${lead.trip.destination}, departing ${new Date(
          lead.trip.departure_date
        ).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}, ${
          lead.trip.duration_days
        } days, INR ${lead.trip.price_per_person.toLocaleString('en-IN')} per person.`
      : 'No specific trip selected.'

    const prompt = `You are a travel consultant for Nomichi, a curated group trips company. Write a short, warm, conversational WhatsApp message to follow up with a potential customer.

Customer details:
- Name: ${lead.name}
- Party size: ${lead.party_size} traveller${lead.party_size > 1 ? 's' : ''}
- ${tripInfo}
${lead.message ? `- Their message: "${lead.message}"` : ''}
- Lead status: ${lead.status}

Requirements:
- Warm and personal, not salesy
- Address them by first name
- Reference the specific trip if they selected one
- Keep it under 80 words
- No exclamation marks
- No em-dashes
- No words like "unlock", "elevate", "embark", "amazing", "incredible"
- End with a clear next step (e.g., "Would you like to hop on a quick call?")
- WhatsApp-ready: no markdown, plain text only

Output only the message text. Nothing else.`

    const model = getGeminiModel()
    const result = await model.generateContent(prompt)
    const message = result.response.text()

    return NextResponse.json({ message })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('POST /api/ai/whatsapp error:', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
