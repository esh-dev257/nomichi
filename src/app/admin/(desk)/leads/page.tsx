import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Lead, LeadStatus } from '@/types/database'
import LeadsFilters from '@/components/LeadsFilters'
import { Suspense } from 'react'

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  vibe_check_sent: 'Vibe check sent',
  confirmed: 'Confirmed',
  not_a_fit: 'Not a fit',
}

const STATUS_COLORS: Record<LeadStatus, string> = {
  new: 'bg-blue-100 text-blue-700',
  contacted: 'bg-yellow-100 text-yellow-700',
  qualified: 'bg-purple-100 text-purple-700',
  vibe_check_sent: 'bg-orange-100 text-orange-700',
  confirmed: 'bg-green-100 text-green-700',
  not_a_fit: 'bg-stone-100 text-stone-500',
}

interface PageProps {
  searchParams: Promise<{ q?: string; status?: string }>
}

export default async function LeadsPage({ searchParams }: PageProps) {
  const { q, status } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('leads')
    .select('*, trip:trips(title, destination)')
    .order('created_at', { ascending: false })

  if (status && status !== 'all') {
    query = query.eq('status', status as LeadStatus)
  }

  if (q) {
    query = query.or(`name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%`)
  }

  const { data: leads } = await query

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand-dark">Leads</h1>
        <span className="text-sm text-brand-muted">{leads?.length ?? 0} results</span>
      </div>

      <Suspense fallback={null}>
        <LeadsFilters currentQ={q} currentStatus={status} />
      </Suspense>

      <div className="mt-4 overflow-hidden rounded-xl border border-stone-200 bg-white">
        {(!leads || leads.length === 0) ? (
          <p className="p-8 text-center text-sm text-brand-muted">No leads found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-stone-200 text-xs text-brand-muted">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Phone</th>
                <th className="px-4 py-3 text-left font-medium">Trip</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Submitted</th>
                <th className="px-4 py-3 text-left font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {leads.map((lead: Lead & { trip?: { title: string; destination: string } | null }) => (
                <tr key={lead.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-brand-dark">{lead.name}</td>
                  <td className="px-4 py-3 text-brand-muted">{lead.phone}</td>
                  <td className="px-4 py-3 text-brand-muted">
                    {lead.trip ? `${lead.trip.title}` : <span className="italic">None</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[lead.status]}`}
                    >
                      {STATUS_LABELS[lead.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-brand-muted">
                    {new Date(lead.created_at).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/leads/${lead.id}`}
                      className="text-brand-orange hover:underline text-xs font-medium"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
