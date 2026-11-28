'use client'

import { createBrowserClient } from '@supabase/ssr'
import { useRef, useState } from 'react'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const supabase = supabaseUrl && supabaseKey ? createBrowserClient(supabaseUrl, supabaseKey) : null

/**
 * Foto profil upload. Dua opsi: AMBIL DARI KAMERA sekarang atau UPLOAD DARI GALERI.
 * - Izin kamera: browser native prompt (getUserMedia/capture).
 * - Simpan ke Supabase Storage bucket `avatars` (perlu dibuat) -> avatar_url publik.
 * - `onUploaded(url)` dipanggil dengan URL hasil; caller set `avatar_url`.
 */
export default function AvatarUpload({
  currentUrl,
  onUploaded,
}: {
  currentUrl?: string | null
  onUploaded?: (url: string) => void
}) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(currentUrl ?? null)

  async function handleFile(file: File | null | undefined) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Pilih file gambar.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      // preview lokal
      setPreview(URL.createObjectURL(file))
      if (!supabase) throw new Error('Supabase client tidak tersedia')
      const ext = file.name.split('.').pop() ?? 'jpg'
      const path = `${Date.now()}.${ext}`
      // upload ke bucket `avatars`. Perlu bucket `avatars` + storage policy.
      const { error: upErr } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true, contentType: file.type })
      if (upErr) throw upErr
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      setPreview(data.publicUrl)
      onUploaded?.(data.publicUrl)
    } catch (e) {
      setError(
        e instanceof Error ? `${e.message}. Pastikan bucket 'avatars' ada.` : 'Upload gagal.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-4">
        {preview ? (
          // biome-ignore lint/performance/noImgElement: preview/public url arbitrary
          <img src={preview} alt="foto profil" className="h-16 w-16 rounded-full object-cover" />
        ) : (
          <div className="h-16 w-16 rounded-full bg-gray-200" aria-hidden="true" />
        )}
        <div className="flex flex-wrap gap-2">
          {/* Ambil dari KAMERA sekarang */}
          <button
            type="button"
            disabled={busy}
            onClick={() => cameraRef.current?.click()}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            📷 Ambil dari Kamera
          </button>
          {/* Upload dari GALERI */}
          <button
            type="button"
            disabled={busy}
            onClick={() => galleryRef.current?.click()}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            🖼️ Upload dari Galeri
          </button>
        </div>
      </div>

      {/* input kamera: capture environment -> izin kamera native browser; hidden */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {/* input galeri: tanpa capture -> pilih dari galeri/file; hidden */}
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {busy && <p className="text-xs text-gray-500">Mengunggah…</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
      <p className="text-xs text-gray-400">Atau isi URL gambar di bawah.</p>
    </div>
  )
}
