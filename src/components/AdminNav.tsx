'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard' },
  { href: '/admin/leads', label: 'Leads' },
  { href: '/admin/trips', label: 'Trips' },
]

export default function AdminNav({ userEmail }: { userEmail: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  return (
    <aside className="flex w-56 flex-col border-r border-stone-200 bg-white">
      <div className="border-b border-stone-200 px-5 py-4">
        <span className="font-bold text-brand-dark">Nomichi</span>
        <p className="text-xs text-brand-muted mt-0.5">Trip Desk</p>
      </div>

      <nav className="flex-1 px-3 py-4">
        {NAV.map(({ href, label }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`mb-1 flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-orange-50 text-brand-orange'
                  : 'text-brand-muted hover:bg-stone-100 hover:text-brand-dark'
              }`}
            >
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-stone-200 p-4">
        <p className="truncate text-xs text-brand-muted mb-2">{userEmail}</p>
        <button
          onClick={handleLogout}
          className="w-full rounded-md border border-stone-200 px-3 py-1.5 text-xs text-brand-muted hover:bg-stone-100 transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  )
}
