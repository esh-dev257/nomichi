import { createClient } from '@/lib/supabase/server'
import type { Trip } from '@/types/database'
import LeadForm from '@/components/LeadForm'
import TripCard from '@/components/TripCard'

export const revalidate = 60

export default async function HomePage() {
  const supabase = await createClient()

  const { data: trips } = await supabase
    .from('trips')
    .select('*')
    .eq('is_active', true)
    .order('departure_date', { ascending: true })

  return (
    <main className="min-h-screen bg-brand-white">
      <header className="border-b border-stone-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <span className="text-xl font-bold text-brand-dark">Nomichi</span>
          <a
            href="#enquire"
            className="rounded-md bg-brand-orange px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
          >
            Plan a trip
          </a>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="text-4xl font-bold text-brand-dark">
          Curated group trips.
          <br />
          <span className="text-brand-orange">Real experiences.</span>
        </h1>
        <p className="mt-4 max-w-xl text-brand-muted">
          Small groups. Handpicked routes. No fuss itineraries. Pick a trip below and we will reach out within 24 hours.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-16">
        <h2 className="mb-6 text-xl font-semibold text-brand-dark">
          Upcoming trips
        </h2>

        {(!trips || trips.length === 0) ? (
          <p className="text-brand-muted">No trips available right now. Check back soon.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip: Trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </section>

      <section id="enquire" className="bg-white border-t border-stone-200">
        <div className="mx-auto max-w-xl px-6 py-16">
          <h2 className="mb-2 text-2xl font-bold text-brand-dark">
            Get in touch
          </h2>
          <p className="mb-8 text-brand-muted text-sm">
            Tell us which trip interests you and we will get back to you.
          </p>
          <LeadForm trips={trips ?? []} />
        </div>
      </section>

      <footer className="border-t border-stone-200 px-6 py-8 text-center text-sm text-brand-muted">
        &copy; {new Date().getFullYear()} Nomichi. All rights reserved.
      </footer>
    </main>
  )
}
