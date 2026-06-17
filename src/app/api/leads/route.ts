import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, phone, email, trip_id, party_size, message } = body

    if (!name || !phone) {
      return NextResponse.json({ error: 'name and phone required' }, { status: 400 })
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json({ error: 'invalid phone number' }, { status: 400 })
    }

    const supabase = createServiceClient()

    const { data, error } = await supabase
      .from('leads')
      .insert({
        name,
        phone,
        email: email ?? null,
        trip_id: trip_id ?? null,
        party_size: party_size ?? 1,
        message: message ?? null,
        status: 'new',
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data, { status: 201 })
  } catch (err) {
    console.error('POST /api/leads error:', err)
    return NextResponse.json({ error: 'internal server error' }, { status: 500 })
  }
}
