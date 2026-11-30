import UserList from '../../../../src/components/user-list'
import { withUserContext } from '../../../../src/lib/db'
import { getUserClaims } from '../../../../src/lib/supabase'

export default async function FollowingPage({ params }: { params: Promise<{ username: string }> }) {
  const session = await getUserClaims()
  if (!session) return null
  const { username } = await params
  const list = await withUserContext(session, async (tx) => {
    const profile = await tx.profiles.findFirst({ where: { username } }).catch(() => null)
    if (!profile) return []
    const rows = await tx.follows.findMany({ where: { follower_id: profile.id } })
    const profiles = await Promise.all(
      rows.map((r) => tx.profiles.findUnique({ where: { id: r.following_id } }).catch(() => null)),
    )
    return profiles.filter((p): p is NonNullable<typeof p> => p != null)
  }).catch(() => [])
  return <UserList title={`Diikuti @${username}`} users={list} />
}
