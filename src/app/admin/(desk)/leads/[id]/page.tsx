import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import type { Lead, CallLog, LeadStatus, Trip } from '@/types/database'
import PipelineStepper from '@/components/PipelineStepper'
import CallLogSection from '@/components/CallLogSection'
import AIButtons from '@/components/AIButtons'
import LeadMeta from '@/components/LeadMeta'

interface PageProps {
  params: Promise<{ id: string }>
}

const STATUS_ORDER: LeadStatus[] = [
  'new',
  'contacted',
  'qualified',
  'vibe_check_sent',
  'confirmed',
  'not_a_fit',
]

type LeadWithTrip = Lead & {
  trip: Pick<Trip, 'title' | 'destination' | 'departure_date' | 'price_per_person'> | null
}

export default async function LeadDetailPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const [leadRes, callLogsRes] = await Promise.all([
    supabase
      .from('leads')
      .select('*, trip:trips(title, destination, departure_date, price_per_person)')
      .eq('id', id)
      .single(),
    supabase
      .from('call_logs')
      .select('*')
      .eq('lead_id', id)
      .order('called_at', { ascending: false }),
  ])

  const lead = leadRes.data as LeadWithTrip | null
  const callLogs = (callLogsRes.data ?? []) as CallLog[]

  if (!lead) notFound()

  return (
    <div className="mx-auto max-w-3xl p-8">
      <div className="mb-6">
        <a href="/admin/leads" className="text-xs text-brand-muted hover:text-brand-dark">
          &larr; Back to leads
        </a>
        <h1 className="mt-2 text-2xl font-bold text-brand-dark">{lead.name}</h1>
        <p className="text-sm text-brand-muted">
          {lead.phone}
          {lead.email ? ` · ${lead.email}` : ''}
        </p>
      </div>

      <PipelineStepper leadId={id} currentStatus={lead.status} statusOrder={STATUS_ORDER} />

      <LeadMeta lead={lead} />

      <AIButtons lead={lead} callLogs={callLogs} />

      <CallLogSection leadId={id} callLogs={callLogs} />
    </div>
  )
}
