'use server'

import { toggleFollow } from '../../books/[id]/review-actions'

/** Follow/unfollow dari profil publik. */
export async function followForm(formData: FormData): Promise<void> {
  await toggleFollow((formData.get('id') as string) ?? '')
}
