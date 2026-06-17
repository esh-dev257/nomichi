import type { Trip } from '@/types/database'
import Image from 'next/image'

interface TripCardProps {
  trip: Trip
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)
}

export default function TripCard({ trip }: TripCardProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      {trip.image_url ? (
        <div className="relative h-48 w-full">
          <Image
            src={trip.image_url}
            alt={trip.title}
            fill
            className="object-cover"
          />
        </div>
      ) : (
        <div className="h-48 w-full bg-stone-100 flex items-center justify-center">
          <span className="text-brand-muted text-sm">No image</span>
        </div>
      )}

      <div className="p-4">
        <h3 className="font-semibold text-brand-dark">{trip.title}</h3>
        <p className="text-sm text-brand-muted">{trip.destination}</p>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-brand-muted">
            {trip.duration_days} days &middot; {formatDate(trip.departure_date)}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span className="font-semibold text-brand-orange">
            {formatPrice(trip.price_per_person)}
            <span className="text-xs font-normal text-brand-muted"> /person</span>
          </span>
          <span className="text-xs text-brand-muted">{trip.max_seats} seats</span>
        </div>

        {trip.description && (
          <p className="mt-3 text-xs text-brand-muted line-clamp-2">
            {trip.description}
          </p>
        )}

        <a
          href="#enquire"
          className="mt-4 block w-full rounded-md bg-brand-orange px-4 py-2 text-center text-sm font-medium text-white hover:opacity-90 transition-opacity"
        >
          Enquire now
        </a>
      </div>
    </div>
  )
}
