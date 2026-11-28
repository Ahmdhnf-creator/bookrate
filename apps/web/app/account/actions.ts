'use server'

import { withUserContext } from '@bookrate/db'
import { revalidatePath } from 'next/cache'
import { getUserClaims } from '../../src/lib/supabase'

function getStr(fd: FormData, key: string): string {
  return (fd.get(key) as string) ?? ''
}

/** Edit profil: nickname (display_name + username) + foto (avatar_url). UPDATE own. */
export async function updateProfile(
  formData: FormData,
): Promise<{ status: 'saved' | 'unauthenticated' | 'invalid' }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }

  const display_name = getStr(formData, 'display_name').trim().slice(0, 100)
  const username = getStr(formData, 'username').trim()
  const avatar_url = getStr(formData, 'avatar_url').trim() || null

  // username constraint profiles_username_len 3..30 + unique
  if (username.length < 3 || username.length > 30) return { status: 'invalid' }

  await withUserContext(claims, async (tx) => {
    await tx.profiles.update({
      where: { id: claims.sub },
      data: { display_name: display_name || null, username, avatar_url, updated_at: new Date() },
    })
  })

  revalidatePath('/account')
  revalidatePath('/account/edit')
  return { status: 'saved' }
}
