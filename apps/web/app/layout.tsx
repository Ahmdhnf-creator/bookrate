import type { Metadata } from 'next'
import Navbar from '../src/components/navbar'
import { getUserClaims } from '../src/lib/supabase'
import './globals.css'

export const metadata: Metadata = {
  title: 'readora',
  description: 'Track, rate, and share your books.',
}

export default async function RootLayout({ children }: React.PropsWithChildren) {
  const session = await getUserClaims()

  return (
    <html lang="id">
      <body className="min-h-screen antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  )
}
