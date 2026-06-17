'use client'

import { useState } from 'react'
import type { Trip } from '@/types/database'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface TripActionsProps {
  trip: Trip
}

export default function TripActions({ trip }: TripActionsProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function toggleActive() {
    setLoading(true)
    const supabase = createClient()
    await supabase
      .from('trips')
      .update({ is_active: !trip.is_active })
      .eq('id', trip.id)
    setLoading(false)
    router.refresh()
  }

  async function deleteTrip() {
    if (!confirm(`Delete "${trip.title}"? This cannot be undone.`)) return
    setLoading(true)
    const supabase = createClient()
    await supabase.from('trips').delete().eq('id', trip.id)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={toggleActive}
        disabled={loading}
        className="text-xs text-brand-muted hover:text-brand-dark transition-colors disabled:opacity-40"
      >
        {trip.is_active ? 'Deactivate' : 'Activate'}
      </button>
      <span className="text-stone-300">|</span>
      <button
        onClick={deleteTrip}
        disabled={loading}
        className="text-xs text-red-400 hover:text-red-600 transition-colors disabled:opacity-40"
      >
        Delete
      </button>
    </div>
  )
}
