'use client'

import { useState } from 'react'
import type { Lead, CallLog } from '@/types/database'

interface AIButtonsProps {
  lead: Lead & {
    trip?: {
      title: string
      destination: string
      departure_date: string
      price_per_person: number
    } | null
  }
  callLogs: CallLog[]
}

export default function AIButtons({ lead, callLogs }: AIButtonsProps) {
  const [whatsapp, setWhatsapp] = useState('')
  const [summary, setSummary] = useState('')
  const [loadingWA, setLoadingWA] = useState(false)
  const [loadingSum, setLoadingSum] = useState(false)

  async function generateWhatsApp() {
    setLoadingWA(true)
    setWhatsapp('')
    try {
      const res = await fetch('/api/ai/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId: lead.id }),
      })
      const data = await res.json()
      if (!res.ok) {
        setWhatsapp(`Error ${res.status}: ${data.error ?? 'unknown'}`)
        return
      }
      setWhatsapp(data.message ?? 'No message returned.')
    } catch (err) {
      setWhatsapp(`Network error: ${String(err)}`)
    } finally {
      setLoadingWA(false)
    }
  }

  async function generateSummary() {
    if (callLogs.length === 0) return
    setLoadingSum(true)
    setSummary('')
    try {
      const res = await fetch('/api/ai/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId: lead.id }),
      })
      const data = await res.json()
      if (!res.ok) {
        setSummary(`Error ${res.status}: ${data.error ?? 'unknown'}`)
        return
      }
      setSummary(data.summary ?? 'No summary returned.')
    } catch (err) {
      setSummary(`Network error: ${String(err)}`)
    } finally {
      setLoadingSum(false)
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="mb-6 rounded-xl border border-stone-200 bg-white p-5">
      <h2 className="mb-4 text-sm font-semibold text-brand-dark">AI assist</h2>

      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={generateWhatsApp}
          disabled={loadingWA}
          className="rounded-md border border-brand-orange px-3 py-1.5 text-xs font-medium text-brand-orange hover:bg-orange-50 transition-colors disabled:opacity-60"
        >
          {loadingWA ? 'Generating...' : 'Draft WhatsApp message'}
        </button>

        <button
          onClick={generateSummary}
          disabled={loadingSum || callLogs.length === 0}
          title={callLogs.length === 0 ? 'Add a call log first' : undefined}
          className="rounded-md border border-stone-300 px-3 py-1.5 text-xs font-medium text-brand-muted hover:bg-stone-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loadingSum ? 'Summarising...' : 'Summarise call logs'}
        </button>
      </div>

      {whatsapp && (
        <div className="mb-4 rounded-lg bg-green-50 border border-green-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-green-800">WhatsApp draft</span>
            <button
              onClick={() => copyToClipboard(whatsapp)}
              className="text-xs text-green-700 hover:underline"
            >
              Copy
            </button>
          </div>
          <p className="text-sm text-green-900 whitespace-pre-wrap">{whatsapp}</p>
        </div>
      )}

      {summary && (
        <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-blue-800">Call log summary</span>
            <button
              onClick={() => copyToClipboard(summary)}
              className="text-xs text-blue-700 hover:underline"
            >
              Copy
            </button>
          </div>
          <p className="text-sm text-blue-900 whitespace-pre-wrap">{summary}</p>
        </div>
      )}
    </div>
  )
}
