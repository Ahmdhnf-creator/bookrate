'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname()
  const active = href === '/' ? pathname === '/' : pathname.startsWith(href)

  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={
        active
          ? 'rounded px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-50'
          : 'rounded px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-blue-700 hover:bg-gray-50'
      }
    >
      {children}
    </Link>
  )
}
