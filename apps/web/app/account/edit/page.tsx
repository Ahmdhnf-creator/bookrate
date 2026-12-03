import { withUserContext } from '../../../src/lib/db'
import { getUserClaims } from '../../../src/lib/supabase'
import ProfileForm from './profile-form'

export default async function EditAccountPage() {
  const session = await getUserClaims()
  if (!session) return null
  const profile = await withUserContext(session, (tx) =>
    tx.profiles.findUnique({ where: { id: session.sub } }),
  ).catch(() => null)

  return (
    <main className="min-h-screen bg-home-cream px-4 py-10 font-home-body text-home-dark-text">
      <div className="mx-auto max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-widest text-home-yellow">
          Pengaturan akun
        </p>
        <h1 className="mt-2 font-home-display text-2xl font-semibold text-home-dark-text md:text-3xl">
          Edit Profil
        </h1>
        <p className="mt-1 text-sm text-home-secondary-text">Nickname + foto profil</p>
        <div className="mt-8 rounded-lg border border-home-outline bg-white p-6 shadow-sm">
          <ProfileForm
            display_name={profile?.display_name ?? null}
            username={profile?.username ?? ''}
            avatar_url={profile?.avatar_url ?? null}
          />
        </div>
      </div>
    </main>
  )
}
