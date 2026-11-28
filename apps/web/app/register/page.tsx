'use client'

import { createBrowserClient } from '@supabase/ssr'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
if (!supabaseUrl || !supabaseKey) throw new Error('Missing Supabase env')
const supabase = createBrowserClient(supabaseUrl, supabaseKey)

/** Buat akun in-app + cantumkan nickname + foto profil. */
export default function RegisterPage() {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const fd = new FormData(e.currentTarget)
    const email = fd.get('email') as string
    const password = fd.get('password') as string
    const nickname = (fd.get('nickname') as string).trim()
    const username =
      (fd.get('username') as string).trim() || nickname.replace(/\s+/g, '_').slice(0, 30)
    const avatar_url = (fd.get('avatar_url') as string).trim()

    const { error: err } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: nickname, username, avatar_url } },
    })
    setLoading(false)
    if (err) {
      setError(err.message)
      return
    }
    router.push('/account/edit')
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-gray-50">
      <section className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Buat akun BookRate</h1>
        {error && (
          <div className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-600" role="alert">
            {error}
          </div>
        )}
        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <label htmlFor="nickname" className="block text-sm font-medium text-gray-700">
              Nickname
            </label>
            <input
              id="nickname"
              name="nickname"
              required
              className="mt-1 w-full rounded-2xl border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700">
              Username (unik, 3-30)
            </label>
            <input
              id="username"
              name="username"
              minLength={3}
              maxLength={30}
              className="mt-1 w-full rounded-2xl border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="avatar_url" className="block text-sm font-medium text-gray-700">
              Foto profil (URL, opsional)
            </label>
            <input
              id="avatar_url"
              name="avatar_url"
              type="url"
              placeholder="https://…/foto.jpg"
              className="mt-1 w-full rounded-2xl border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="mt-1 w-full rounded-2xl border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              className="mt-1 w-full rounded-2xl border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent/90 disabled:opacity-50"
          >
            {loading ? 'Memproses…' : 'Buat akun'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-500">
          <a href="/login" className="text-accent hover:underline">
            Sudah punya akun? Masuk
          </a>
        </p>
      </section>
    </main>
  )
}
