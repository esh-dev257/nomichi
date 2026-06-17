'use client'

import { useState } from 'react'
import type { Lead } from '@/types/database'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface LeadMetaProps {
  lead: Lead & {
    trip?: {
      title: string
      destination: string
      departure_date: string
      price_per_person: number
    } | null
  }
}

export default function LeadMeta({ lead }: LeadMetaProps) {
  const [notes, setNotes] = useState(lead.notes ?? '')
  const [assignedTo, setAssignedTo] = useState(lead.assigned_to ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const router = useRouter()

  async function save() {
    setSaving(true)
    const supabase = createClient()
    await supabase
      .from('leads')
      .update({
        notes: notes.trim() || null,
        assigned_to: assignedTo.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', lead.id)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    router.refresh()
  }

  return (
    <div className="mb-6 rounded-xl border border-stone-200 bg-white p-5">
      <h2 className="mb-4 text-sm font-semibold text-brand-dark">Details</h2>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm mb-4">
        <div>
          <dt className="text-xs text-brand-muted">Party size</dt>
          <dd className="font-medium text-brand-dark">{lead.party_size}</dd>
        </div>
        {lead.trip && (
          <>
            <div>
              <dt className="text-xs text-brand-muted">Trip</dt>
              <dd className="font-medium text-brand-dark">{lead.trip.title}</dd>
            </div>
            <div>
              <dt className="text-xs text-brand-muted">Destination</dt>
              <dd className="font-medium text-brand-dark">{lead.trip.destination}</dd>
            </div>
            <div>
              <dt className="text-xs text-brand-muted">Departure</dt>
              <dd className="font-medium text-brand-dark">
                {new Date(lead.trip.departure_date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </dd>
            </div>
          </>
        )}
        {lead.message && (
          <div className="col-span-2">
            <dt className="text-xs text-brand-muted">Message</dt>
            <dd className="text-brand-dark">{lead.message}</dd>
          </div>
        )}
        <div>
          <dt className="text-xs text-brand-muted">Submitted</dt>
          <dd className="text-brand-dark">
            {new Date(lead.created_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </dd>
        </div>
      </dl>

      <div className="space-y-3 border-t border-stone-100 pt-4">
        <div>
          <label className="block text-xs font-medium text-brand-muted mb-1" htmlFor="assigned">
            Assigned to
          </label>
          <input
            id="assigned"
            type="text"
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            placeholder="Team member name"
            className="w-full rounded-md border border-stone-300 px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-brand-muted mb-1" htmlFor="notes">
            Internal notes
          </label>
          <textarea
            id="notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full resize-none rounded-md border border-stone-300 px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={save}
            disabled={saving}
            className="rounded-md bg-brand-orange px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
          {saved && <span className="text-xs text-green-600">Saved</span>}
        </div>
      </div>
    </div>
  )
}
