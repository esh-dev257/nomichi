'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import type { LeadStatus } from '@/types/database'

const STATUSES: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'vibe_check_sent', label: 'Vibe check sent' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'not_a_fit', label: 'Not a fit' },
]

interface LeadsFiltersProps {
  currentQ?: string
  currentStatus?: string
}

export default function LeadsFilters({ currentQ, currentStatus }: LeadsFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const createQueryString = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString())
      Object.entries(updates).forEach(([key, value]) => {
        if (!value || value === 'all') {
          params.delete(key)
        } else {
          params.set(key, value)
        }
      })
      return params.toString()
    },
    [searchParams]
  )

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    const qs = createQueryString({ q: e.target.value })
    router.push(`${pathname}?${qs}`)
  }

  function handleStatus(value: string) {
    const qs = createQueryString({ status: value })
    router.push(`${pathname}?${qs}`)
  }

  return (
    <div className="flex flex-wrap gap-3">
      <input
        type="search"
        placeholder="Search by name, phone, email..."
        defaultValue={currentQ}
        onChange={handleSearch}
        className="w-64 rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-orange"
      />

      <div className="flex flex-wrap gap-1.5">
        {STATUSES.map(({ value, label }) => {
          const active = (currentStatus ?? 'all') === value
          return (
            <button
              key={value}
              onClick={() => handleStatus(value)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'bg-brand-orange text-white'
                  : 'bg-stone-100 text-brand-muted hover:bg-stone-200'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
