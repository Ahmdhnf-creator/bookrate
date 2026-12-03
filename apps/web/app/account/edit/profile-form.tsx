'use client'

import { useState, useTransition } from 'react'
import AvatarUpload from '../../../src/components/avatar-upload'
import { updateProfile } from '../actions'

export default function ProfileForm({
  display_name,
  username,
  avatar_url,
}: {
  display_name: string | null
  username: string
  avatar_url: string | null
}) {
  const [pending, start] = useTransition()
  const [msg, setMsg] = useState<string | null>(null)
  const [avatarUrl, setAvatarUrl] = useState(avatar_url ?? '')
  return (
    <form
      action={(fd) =>
        start(async () => {
          const r = await updateProfile(fd)
          setMsg(
            r.status === 'saved'
              ? 'Tersimpan.'
              : r.status === 'invalid'
                ? 'Username 3-30 char.'
                : 'Gagal.',
          )
        })
      }
      className="max-w-md space-y-4"
    >
      <div>
        <label htmlFor="display_name" className="block text-sm font-medium text-home-dark-text">
          Nickname (nama tampil)
        </label>
        <input
          id="display_name"
          name="display_name"
          defaultValue={display_name ?? ''}
          className="mt-1 w-full rounded-md border border-home-outline bg-white px-3 py-2 text-sm text-home-dark-text"
        />
      </div>
      <div>
        <label htmlFor="username" className="block text-sm font-medium text-home-dark-text">
          Username (unik, 3-30)
        </label>
        <input
          id="username"
          name="username"
          required
          minLength={3}
          maxLength={30}
          defaultValue={username}
          className="mt-1 w-full rounded-md border border-home-outline bg-white px-3 py-2 text-sm text-home-dark-text"
        />
      </div>
      <div>
        <label htmlFor="avatar_url" className="block text-sm font-medium text-home-dark-text">
          Foto profil
        </label>
        <div className="mt-1">
          <AvatarUpload currentUrl={avatarUrl} onUploaded={(u) => setAvatarUrl(u)} />
        </div>
        <label htmlFor="avatar_url" className="mt-2 block text-xs text-home-secondary-text">
          atau isi URL gambar
        </label>
        <input
          id="avatar_url"
          name="avatar_url"
          type="url"
          placeholder="https://…/foto.jpg"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
          className="mt-1 w-full rounded-md border border-home-outline bg-white px-3 py-2 text-sm text-home-dark-text"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-2xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 disabled:opacity-50"
      >
        Simpan Perubahan
      </button>
      {msg && <p className="text-sm text-home-secondary-text">{msg}</p>}
    </form>
  )
}
