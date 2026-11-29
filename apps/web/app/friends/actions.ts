'use server'

import { withUserContext } from '@bookrate/db'
import { revalidatePath } from 'next/cache'
import { getUserClaims } from '../../src/lib/supabase'

/** Kirim permintaan teman (mutual pending). */
export async function requestFriend(addresseeId: string): Promise<{ status: string }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }
  if (claims.sub === addresseeId) return { status: 'invalid' }
  await withUserContext(claims, async (tx) => {
    await tx.friendships
      .create({ data: { requester_id: claims.sub, addressee_id: addresseeId, status: 'pending' } })
      .catch(() => {})
  })
  revalidatePath('/friends')
  return { status: 'requested' }
}

/** Terima permintaan teman. */
export async function acceptFriend(requesterId: string): Promise<{ status: string }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }
  await withUserContext(claims, async (tx) => {
    await tx.friendships.updateMany({
      where: { requester_id: requesterId, addressee_id: claims.sub },
      data: { status: 'accepted' },
    })
  })
  revalidatePath('/friends')
  return { status: 'accepted' }
}

/** Hapus pertemanan / tolak. */
export async function removeFriend(otherId: string): Promise<{ status: string }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }
  await withUserContext(claims, async (tx) => {
    await tx.friendships.deleteMany({
      where: {
        OR: [
          { requester_id: claims.sub, addressee_id: otherId },
          { requester_id: otherId, addressee_id: claims.sub },
        ],
      },
    })
  })
  revalidatePath('/friends')
  return { status: 'removed' }
}

// --- form-data variants (server action form action, hidden id) ---
export async function requestFriendForm(formData: FormData): Promise<void> {
  await requestFriend((formData.get('id') as string) ?? '')
}
export async function acceptFriendForm(formData: FormData): Promise<void> {
  await acceptFriend((formData.get('id') as string) ?? '')
}
export async function removeFriendForm(formData: FormData): Promise<void> {
  await removeFriend((formData.get('id') as string) ?? '')
}

/** Teman (a) teman=follow. */
export async function addFriendForm(formData: FormData): Promise<void> {
  const { toggleFollow } = await import('../books/[id]/review-actions')
  await toggleFollow((formData.get('id') as string) ?? '')
}
