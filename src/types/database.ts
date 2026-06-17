export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'vibe_check_sent'
  | 'confirmed'
  | 'not_a_fit'

export interface TripRow {
  id: string
  title: string
  destination: string
  duration_days: number
  price_per_person: number
  max_seats: number
  departure_date: string
  image_url: string | null
  description: string | null
  is_active: boolean
  created_at: string
}

export interface LeadRow {
  id: string
  trip_id: string | null
  name: string
  phone: string
  email: string | null
  party_size: number
  message: string | null
  status: LeadStatus
  assigned_to: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface CallLogRow {
  id: string
  lead_id: string
  summary: string | null
  duration_minutes: number | null
  called_at: string
  created_by: string | null
}

export type Trip = TripRow
export type Lead = LeadRow
export type CallLog = CallLogRow

export interface Database {
  public: {
    Tables: {
      trips: {
        Row: TripRow
        Insert: Partial<TripRow> & { title: string; destination: string; price_per_person: number; max_seats: number; departure_date: string; duration_days: number }
        Update: Partial<TripRow>
        Relationships: []
      }
      leads: {
        Row: LeadRow
        Insert: Partial<LeadRow> & { name: string; phone: string }
        Update: Partial<LeadRow>
        Relationships: []
      }
      call_logs: {
        Row: CallLogRow
        Insert: Partial<CallLogRow> & { lead_id: string }
        Update: Partial<CallLogRow>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      lead_status: LeadStatus
    }
  }
}
