'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface TripFormData {
  title: string
  destination: string
  duration_days: string
  price_per_person: string
  max_seats: string
  departure_date: string
  image_url: string
  description: string
}

const INITIAL: TripFormData = {
  title: '',
  destination: '',
  duration_days: '',
  price_per_person: '',
  max_seats: '',
  departure_date: '',
  image_url: '',
  description: '',
}

export default function NewTripForm() {
  const [form, setForm] = useState<TripFormData>(INITIAL)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!form.title || !form.destination || !form.departure_date || !form.price_per_person) {
      setError('Title, destination, departure date, and price are required.')
      return
    }

    setSaving(true)

    try {
      const supabase = createClient()
      const { error: dbError } = await supabase.from('trips').insert({
        title: form.title,
        destination: form.destination,
        duration_days: Number(form.duration_days) || 1,
        price_per_person: Number(form.price_per_person),
        max_seats: Number(form.max_seats) || 10,
        departure_date: form.departure_date,
        image_url: form.image_url.trim() || null,
        description: form.description.trim() || null,
        is_active: true,
      })

      if (dbError) throw dbError

      setForm(INITIAL)
      router.refresh()
    } catch (err) {
      setError('Failed to save trip. Please try again.')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-brand-muted mb-1">
            Title <span className="text-brand-orange">*</span>
          </label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
            placeholder="Spiti Valley Winter Drive"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-brand-muted mb-1">
            Destination <span className="text-brand-orange">*</span>
          </label>
          <input
            name="destination"
            value={form.destination}
            onChange={handleChange}
            className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
            placeholder="Spiti Valley, Himachal Pradesh"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-brand-muted mb-1">
            Departure date <span className="text-brand-orange">*</span>
          </label>
          <input
            name="departure_date"
            type="date"
            value={form.departure_date}
            onChange={handleChange}
            className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-brand-muted mb-1">
            Duration (days)
          </label>
          <input
            name="duration_days"
            type="number"
            min="1"
            value={form.duration_days}
            onChange={handleChange}
            className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-brand-muted mb-1">
            Price per person (INR) <span className="text-brand-orange">*</span>
          </label>
          <input
            name="price_per_person"
            type="number"
            min="0"
            value={form.price_per_person}
            onChange={handleChange}
            className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-brand-muted mb-1">
            Max seats
          </label>
          <input
            name="max_seats"
            type="number"
            min="1"
            value={form.max_seats}
            onChange={handleChange}
            className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-brand-muted mb-1">
          Image URL
        </label>
        <input
          name="image_url"
          type="url"
          value={form.image_url}
          onChange={handleChange}
          className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
          placeholder="https://..."
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-brand-muted mb-1">
          Description
        </label>
        <textarea
          name="description"
          rows={2}
          value={form.description}
          onChange={handleChange}
          className="w-full resize-none rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
        />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="rounded-md bg-brand-orange px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Add trip'}
      </button>
    </form>
  )
}
