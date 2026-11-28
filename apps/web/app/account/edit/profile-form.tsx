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
      className="space-y-4 max-w-md"
    >
      <div>
        <label htmlFor="display_name" className="block text-sm font-medium text-gray-700">
          Nickname (nama tampil)
        </label>
        <input
          id="display_name"
          name="display_name"
          defaultValue={display_name ?? ''}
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
          required
          minLength={3}
          maxLength={30}
          defaultValue={username}
          className="mt-1 w-full rounded-2xl border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label htmlFor="avatar_url" className="block text-sm font-medium text-gray-700">
          Foto profil
        </label>
        <div className="mt-1">
          <AvatarUpload currentUrl={avatarUrl} onUploaded={(u) => setAvatarUrl(u)} />
        </div>
        <label htmlFor="avatar_url" className="mt-2 block text-xs text-gray-500">
          atau isi URL gambar
        </label>
        <input
          id="avatar_url"
          name="avatar_url"
          type="url"
          placeholder="https://…/foto.jpg"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
          className="mt-1 w-full rounded-2xl border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-2xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 disabled:opacity-50"
      >
        Simpan Perubahan
      </button>
      {msg && <p className="text-sm text-gray-600">{msg}</p>}
    </form>
  )
}
