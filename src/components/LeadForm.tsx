'use client'

import { useState } from 'react'
import type { Trip } from '@/types/database'

interface LeadFormProps {
  trips: Trip[]
}

interface FormState {
  name: string
  phone: string
  email: string
  trip_id: string
  party_size: string
  message: string
}

const INITIAL: FormState = {
  name: '',
  phone: '',
  email: '',
  trip_id: '',
  party_size: '1',
  message: '',
}

function validatePhone(phone: string) {
  return /^[6-9]\d{9}$/.test(phone.replace(/\s/g, ''))
}

export default function LeadForm({ trips }: LeadFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL)
  const [errors, setErrors] = useState<Partial<FormState>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  function validate() {
    const e: Partial<FormState> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.phone.trim()) {
      e.phone = 'Phone is required'
    } else if (!validatePhone(form.phone)) {
      e.phone = 'Enter a valid 10-digit Indian mobile number'
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Enter a valid email address'
    }
    if (!form.party_size || Number(form.party_size) < 1) {
      e.party_size = 'Party size must be at least 1'
    }
    return e
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof FormState]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setStatus('loading')

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.replace(/\s/g, ''),
          email: form.email.trim() || null,
          trip_id: form.trip_id || null,
          party_size: Number(form.party_size),
          message: form.message.trim() || null,
        }),
      })

      if (!res.ok) throw new Error('Failed to submit')

      setStatus('success')
      setForm(INITIAL)
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-6 text-center">
        <p className="font-semibold text-green-800">We received your enquiry.</p>
        <p className="mt-1 text-sm text-green-700">
          Our team will reach out within 24 hours.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-brand-dark" htmlFor="name">
          Full name <span className="text-brand-orange">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={form.name}
          onChange={handleChange}
          className={`mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange ${
            errors.name ? 'border-red-400' : 'border-stone-300'
          }`}
          placeholder="Priya Sharma"
        />
        {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-brand-dark" htmlFor="phone">
          Mobile number <span className="text-brand-orange">*</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          value={form.phone}
          onChange={handleChange}
          className={`mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange ${
            errors.phone ? 'border-red-400' : 'border-stone-300'
          }`}
          placeholder="9876543210"
          maxLength={10}
        />
        {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-brand-dark" htmlFor="email">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          className={`mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange ${
            errors.email ? 'border-red-400' : 'border-stone-300'
          }`}
          placeholder="priya@example.com"
        />
        {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-brand-dark" htmlFor="trip_id">
          Trip interested in
        </label>
        <select
          id="trip_id"
          name="trip_id"
          value={form.trip_id}
          onChange={handleChange}
          className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
        >
          <option value="">Select a trip (optional)</option>
          {trips.map((trip) => (
            <option key={trip.id} value={trip.id}>
              {trip.title} &mdash; {trip.destination}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-brand-dark" htmlFor="party_size">
          Number of travellers <span className="text-brand-orange">*</span>
        </label>
        <input
          id="party_size"
          name="party_size"
          type="number"
          min="1"
          max="20"
          value={form.party_size}
          onChange={handleChange}
          className={`mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange ${
            errors.party_size ? 'border-red-400' : 'border-stone-300'
          }`}
        />
        {errors.party_size && (
          <p className="mt-1 text-xs text-red-500">{errors.party_size}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-brand-dark" htmlFor="message">
          Anything else?
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          value={form.message}
          onChange={handleChange}
          className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange resize-none"
          placeholder="Dates that work for you, questions, preferences..."
        />
      </div>

      {status === 'error' && (
        <p className="text-sm text-red-500">
          Something went wrong. Please try again or reach out directly.
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full rounded-md bg-brand-orange px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-60"
      >
        {status === 'loading' ? 'Submitting...' : 'Send enquiry'}
      </button>
    </form>
  )
}
