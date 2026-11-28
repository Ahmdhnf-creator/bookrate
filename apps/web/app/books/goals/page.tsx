import Link from 'next/link'
import EmptyState from '../../../src/components/empty-state'
import { withUserContext } from '../../../src/lib/db'
import { getUserClaims } from '../../../src/lib/supabase'

export default async function GoalsPage() {
  const session = await getUserClaims()
  if (!session) return null

  const claims = session
  const goals = await withUserContext(claims, async (tx) =>
    tx.reading_goals.findMany({ orderBy: { year: 'desc' } }),
  )

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Tujuan Membaca</h1>
          <p className="mt-1 text-gray-500">{goals.length} tujuan</p>
        </div>
        <Link
          href="/books/goals/new"
          className="rounded-2xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 transition"
        >
          + Tambah
        </Link>
      </header>

      <div className="space-y-3">
        {goals.map((goal) => (
          <Link
            key={goal.id}
            href={`/books/goals/${goal.id}`}
            className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 hover:bg-gray-50 transition"
          >
            <div>
              <p className="font-medium text-gray-900">
                {goal.period} {goal.year}
              </p>
              <p className="text-sm text-gray-500">Target: {goal.target_books} buku</p>
            </div>
            <span className="text-sm text-gray-400">{goal.user_id}</span>
          </Link>
        ))}
        {goals.length === 0 && (
          <div className="text-center py-8">
            <EmptyState
              message="Belum ada tujuan membaca."
              actionLabel="Buat tujuan"
              actionHref="/books/goals/new"
            />
            <Link
              href="/books/goals/new"
              className="mt-3 inline-block text-sm font-medium text-accent hover:text-accent"
            >
              Buat tujuan baru →
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
