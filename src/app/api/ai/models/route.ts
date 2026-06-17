import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function GET() {
  const key = process.env.GOOGLE_GENERATIVE_AI_KEY
  if (!key) return NextResponse.json({ error: 'no key' }, { status: 500 })

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`
  )
  const data = await res.json()
  const names = (data.models ?? []).map((m: { name: string }) => m.name)
  return NextResponse.json({ models: names })
}
