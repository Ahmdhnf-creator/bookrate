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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght@100..700&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  )
}
