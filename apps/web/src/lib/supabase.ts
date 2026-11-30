import { type CookieOptions, createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Akses harus statis (process.env.NEXT_PUBLIC_X), bukan process.env[key].
// Next.js hanya meng-inline referensi statis; akses dinamis dibaca dari
// polyfill process.env yang kosong di browser. File ini server-only sehingga
// selama ini masih berfungsi, tetapi polanya menipu bila disalin ke client.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

export async function createClient() {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Missing environment variable: NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    )
  }

  const cookieStore = await cookies()

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options)
          }
        } catch {
          // The `setAll` method was called from a Server Component
        }
      },
    },
  })
}

/**
 * Ambil JWT claims (sub, role) dari session Supabase Auth.
 * Mengembalikan null jika user belum login.
 */
export async function getUserClaims() {
  const supabase = await createClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    return null
  }

  return {
    sub: session.user.id,
    role: session.user.role ?? 'authenticated',
  }
}
