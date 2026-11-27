import type { Metadata } from 'next'
import NavBar from '../src/components/nav-bar'
import { getUserClaims } from '../src/lib/supabase'
import './globals.css'

export const metadata: Metadata = {
  title: 'BookRate',
  description: 'Track, rate, and share your books.',
}

export default async function RootLayout({ children }: React.PropsWithChildren) {
  const session = await getUserClaims()

  return (
    <html lang="id">
      <body className="min-h-screen bg-white text-gray-900 antialiased">
        {session ? <NavBar /> : null}
        {children}
      </body>
    </html>
  )
}
