'use client'

import { useState } from 'react'
import type { CallLog } from '@/types/database'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface CallLogSectionProps {
  leadId: string
  callLogs: CallLog[]
}

export default function CallLogSection({ leadId, callLogs }: CallLogSectionProps) {
  const [open, setOpen] = useState(false)
  const [summary, setSummary] = useState('')
  const [duration, setDuration] = useState('')
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  async function addLog() {
    if (!summary.trim()) return
    setSaving(true)
    const supabase = createClient()
    await supabase.from('call_logs').insert({
      lead_id: leadId,
      summary: summary.trim(),
      duration_minutes: duration ? Number(duration) : null,
      called_at: new Date().toISOString(),
    })
    setSummary('')
    setDuration('')
    setOpen(false)
    setSaving(false)
    router.refresh()
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-brand-dark">Call logs</h2>
        <button
          onClick={() => setOpen((v) => !v)}
          className="text-xs font-medium text-brand-orange hover:underline"
        >
          {open ? 'Cancel' : '+ Add log'}
        </button>
      </div>

      {open && (
        <div className="mb-4 space-y-3 rounded-lg bg-stone-50 p-4">
          <div>
            <label className="block text-xs font-medium text-brand-muted mb-1">
              Summary
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full resize-none rounded-md border border-stone-300 px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
              placeholder="Notes from the call..."
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-brand-muted mb-1">
              Duration (minutes)
            </label>
            <input
              type="number"
              min="1"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-28 rounded-md border border-stone-300 px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
            />
          </div>
          <button
            onClick={addLog}
            disabled={saving || !summary.trim()}
            className="rounded-md bg-brand-orange px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save log'}
          </button>
        </div>
      )}

      {callLogs.length === 0 ? (
        <p className="text-sm text-brand-muted">No call logs yet.</p>
      ) : (
        <div className="space-y-3">
          {callLogs.map((log) => (
            <div key={log.id} className="border-l-2 border-stone-200 pl-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-brand-dark">
                  {new Date(log.called_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                {log.duration_minutes && (
                  <span className="text-xs text-brand-muted">
                    {log.duration_minutes} min
                  </span>
                )}
              </div>
              <p className="text-sm text-brand-dark whitespace-pre-wrap">{log.summary}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
