'use client'

import { useState } from 'react'
import type { LeadStatus } from '@/types/database'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  vibe_check_sent: 'Vibe check sent',
  confirmed: 'Confirmed',
  not_a_fit: 'Not a fit',
}

interface PipelineStepperProps {
  leadId: string
  currentStatus: LeadStatus
  statusOrder: LeadStatus[]
}

export default function PipelineStepper({
  leadId,
  currentStatus,
  statusOrder,
}: PipelineStepperProps) {
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const mainStatuses = statusOrder.filter(
    (s): s is Exclude<LeadStatus, 'not_a_fit'> => s !== 'not_a_fit'
  )

  const currentIndex = mainStatuses.indexOf(
    currentStatus as Exclude<LeadStatus, 'not_a_fit'>
  )

  async function updateStatus(status: LeadStatus) {
    if (status === currentStatus || saving) return
    setSaving(true)
    const supabase = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any)
      .from('leads')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', leadId)
    setSaving(false)
    router.refresh()
  }

  return (
    <div className="mb-6 rounded-xl border border-stone-200 bg-white p-5">
      <h2 className="mb-4 text-sm font-semibold text-brand-dark">Pipeline</h2>

      <div className="flex items-center gap-0">
        {mainStatuses.map((status, i) => {
          const done = i < currentIndex || currentStatus === status
          const active = currentStatus === status
          const isLast = i === mainStatuses.length - 1

          return (
            <div key={status} className="flex flex-1 items-center">
              <button
                onClick={() => updateStatus(status)}
                disabled={saving}
                className="flex flex-col items-center gap-1 flex-1 group"
              >
                <div
                  className={`h-7 w-7 rounded-full border-2 text-xs font-semibold flex items-center justify-center transition-colors ${
                    active
                      ? 'border-brand-orange bg-brand-orange text-white'
                      : done
                      ? 'border-brand-orange bg-white text-brand-orange'
                      : 'border-stone-300 bg-white text-stone-400 group-hover:border-stone-400'
                  }`}
                >
                  {i + 1}
                </div>
                <span
                  className={`text-center text-[10px] leading-tight ${
                    active
                      ? 'font-semibold text-brand-orange'
                      : done
                      ? 'text-brand-orange'
                      : 'text-stone-400'
                  }`}
                >
                  {STATUS_LABELS[status]}
                </span>
              </button>

              {!isLast && (
                <div
                  className={`h-0.5 w-full ${
                    i < currentIndex ? 'bg-brand-orange' : 'bg-stone-200'
                  }`}
                />
              )}
            </div>
          )
        })}
      </div>

      {currentStatus !== 'not_a_fit' && (
        <button
          onClick={() => updateStatus('not_a_fit')}
          disabled={saving}
          className="mt-4 text-xs text-stone-400 hover:text-red-500 transition-colors"
        >
          Mark as not a fit
        </button>
      )}

      {currentStatus === 'not_a_fit' && (
        <p className="mt-3 text-xs font-medium text-stone-500">
          Status: Not a fit
        </p>
      )}
    </div>
  )
}
