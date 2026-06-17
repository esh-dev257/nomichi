import { createClient } from '@/lib/supabase/server'
import type { Trip } from '@/types/database'
import TripActions from '@/components/TripActions'
import NewTripForm from '@/components/NewTripForm'

export default async function TripsPage() {
  const supabase = await createClient()

  const { data: trips } = await supabase
    .from('trips')
    .select('*')
    .order('departure_date', { ascending: true })

  return (
    <div className="p-8">
      <h1 className="mb-8 text-2xl font-bold text-brand-dark">Trips</h1>

      <div className="mb-8 rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="mb-4 text-sm font-semibold text-brand-dark">Add new trip</h2>
        <NewTripForm />
      </div>

      <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        {(!trips || trips.length === 0) ? (
          <p className="p-8 text-center text-sm text-brand-muted">No trips yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-stone-200 text-xs text-brand-muted">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Trip</th>
                <th className="px-4 py-3 text-left font-medium">Destination</th>
                <th className="px-4 py-3 text-left font-medium">Departure</th>
                <th className="px-4 py-3 text-left font-medium">Price</th>
                <th className="px-4 py-3 text-left font-medium">Seats</th>
                <th className="px-4 py-3 text-left font-medium">Active</th>
                <th className="px-4 py-3 text-left font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {trips.map((trip: Trip) => (
                <tr key={trip.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-brand-dark">{trip.title}</td>
                  <td className="px-4 py-3 text-brand-muted">{trip.destination}</td>
                  <td className="px-4 py-3 text-brand-muted">
                    {new Date(trip.departure_date).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-4 py-3 text-brand-muted">
                    {new Intl.NumberFormat('en-IN', {
                      style: 'currency',
                      currency: 'INR',
                      maximumFractionDigits: 0,
                    }).format(trip.price_per_person)}
                  </td>
                  <td className="px-4 py-3 text-brand-muted">{trip.max_seats}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block h-2 w-2 rounded-full ${
                        trip.is_active ? 'bg-green-500' : 'bg-stone-300'
                      }`}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <TripActions trip={trip} />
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
