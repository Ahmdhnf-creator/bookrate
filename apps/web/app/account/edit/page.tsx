import PageHeader from '../../../src/components/page-header'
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
    <section className="mx-auto w-full max-w-2xl px-4 py-8">
      <PageHeader title="Edit Profil" subtitle="Nickname + foto profil" />
      <ProfileForm
        display_name={profile?.display_name ?? null}
        username={profile?.username ?? ''}
        avatar_url={profile?.avatar_url ?? null}
      />
    </section>
  )
}
