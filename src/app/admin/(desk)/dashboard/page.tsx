import { createClient } from '@/lib/supabase/server'
import type { LeadRow, TripRow, LeadStatus } from '@/types/database'

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  vibe_check_sent: 'Vibe check sent',
  confirmed: 'Confirmed',
  not_a_fit: 'Not a fit',
}

export default async function DashboardPage() {
  const supabase = await createClient()

  const [{ data: leadsRaw }, { data: tripsRaw }] = await Promise.all([
    supabase.from('leads').select('id, status, created_at'),
    supabase.from('trips').select('id, is_active'),
  ])

  const leads = (leadsRaw ?? []) as Pick<LeadRow, 'id' | 'status' | 'created_at'>[]
  const trips = (tripsRaw ?? []) as Pick<TripRow, 'id' | 'is_active'>[]

  const totalLeads = leads.length
  const confirmedLeads = leads.filter((l) => l.status === 'confirmed').length
  const newLeads = leads.filter((l) => l.status === 'new').length
  const activeTrips = trips.filter((t) => t.is_active).length

  const byStatus = leads.reduce<Record<string, number>>((acc, lead) => {
    acc[lead.status] = (acc[lead.status] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="p-8">
      <h1 className="mb-8 text-2xl font-bold text-brand-dark">Dashboard</h1>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total leads" value={totalLeads} />
        <StatCard label="New leads" value={newLeads} accent />
        <StatCard label="Confirmed" value={confirmedLeads} />
        <StatCard label="Active trips" value={activeTrips} />
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="mb-4 font-semibold text-brand-dark">Leads by status</h2>
        <div className="space-y-3">
          {Object.entries(STATUS_LABELS).map(([status, label]) => {
            const count = byStatus[status] ?? 0
            const pct = totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0
            return (
              <div key={status}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-brand-muted">{label}</span>
                  <span className="font-medium text-brand-dark">{count}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                  <div
                    className="h-1.5 rounded-full bg-brand-orange"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string
  value: number
  accent?: boolean
}) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5">
      <p className="text-sm text-brand-muted">{label}</p>
      <p
        className={`mt-1 text-3xl font-bold ${accent ? 'text-brand-orange' : 'text-brand-dark'}`}
      >
        {value}
      </p>
    </div>
  )
}
