'use client'

import { createBrowserClient } from '@supabase/ssr'
import { useRef, useState } from 'react'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const supabase = supabaseUrl && supabaseKey ? createBrowserClient(supabaseUrl, supabaseKey) : null

/**
 * Foto profil upload. Dua opsi:
 * - "Ambil dari Kamera": kamera IN-APP via navigator.mediaDevices.getUserMedia (jalan di desktop + mobile, butuh izin kamera).
 *   Jepret -> <canvas> -> upload. (fallback native <input capture> di mobile.)
 * - "Upload dari Galeri": <input type=file accept=image/*> tanpa capture.
 * - Simpan Supabase Storage bucket `avatars` -> avatar_url; onUploaded(url).
 */
export default function AvatarUpload({
  currentUrl,
  onUploaded,
}: {
  currentUrl?: string | null
  onUploaded?: (url: string) => void
}) {
  const galleryRef = useRef<HTMLInputElement>(null)
  const captureFallbackRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(currentUrl ?? null)
  const [cameraOn, setCameraOn] = useState(false)

  async function upload(file: File | Blob, name: string, type: string) {
    setPreview(URL.createObjectURL(file))
    if (!supabase) throw new Error('Supabase client tidak tersedia')
    const ext = name.split('.').pop() ?? 'jpg'
    const path = `${Date.now()}.${ext}`
    try {
      const { error: upErr } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true, contentType: type })
      if (upErr) throw upErr
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      setPreview(data.publicUrl)
      onUploaded?.(data.publicUrl)
    } catch {
      // fallback: base64 data-URL (tanpa Supabase Storage) -> simpan ke profiles.avatar_url.
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error('read failed'))
        reader.readAsDataURL(file)
      })
      setPreview(dataUrl)
      onUploaded?.(dataUrl)
    }
  }

  // === KAMERA in-app ===
  async function startCamera() {
    setError(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      // fallback native kamera (mobile)
      captureFallbackRef.current?.click()
      return
    }
    try {
      setBusy(true)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      })
      streamRef.current = stream
      setCameraOn(true)
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => {})
      }
    } catch (e) {
      setError(
        e instanceof Error ? `Kamera ditolak/tak tersedia: ${e.message}` : 'Tak bisa akses kamera.',
      )
      // fallback native
      captureFallbackRef.current?.click()
    } finally {
      setBusy(false)
    }
  }

  function stopCamera() {
    for (const track of streamRef.current?.getTracks() ?? []) {
      track.stop()
    }
    streamRef.current = null
    setCameraOn(false)
  }

  async function snap() {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    setBusy(true)
    setError(null)
    try {
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.9))
      if (!blob) throw new Error('Gagal ambil frame')
      await upload(blob, `camera-${Date.now()}.jpg`, 'image/jpeg')
      stopCamera()
    } catch (e) {
      setError(
        e instanceof Error ? `${e.message}. Pastikan bucket 'avatars' ada.` : 'Upload gagal.',
      )
    } finally {
      setBusy(false)
    }
  }

  // === GALERI ===
  async function handleGallery(file: File | null | undefined) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Pilih file gambar.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await upload(file, file.name, file.type)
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
          <button
            type="button"
            disabled={busy}
            onClick={startCamera}
            className="rounded-2xl border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            📷 Ambil dari Kamera
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => galleryRef.current?.click()}
            className="rounded-2xl border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            🖼️ Upload dari Galeri
          </button>
        </div>
      </div>

      {/* KAMERA in-app */}
      {cameraOn && (
        <div className="space-y-2">
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full max-w-sm rounded-2xl bg-black"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={snap}
              className="rounded-2xl bg-accent px-3 py-1.5 text-sm text-white hover:bg-accent/90 disabled:opacity-50"
            >
              Jepret
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="rounded-2xl border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              Batal kamera
            </button>
          </div>
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />

      {/* GALERI (tanpa capture) */}
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleGallery(e.target.files?.[0])}
      />
      {/* fallback native kamera (mobile, kalau getUserMedia tak ada/ditolak) */}
      <input
        ref={captureFallbackRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleGallery(e.target.files?.[0])}
      />

      {busy && <p className="text-xs text-gray-500">Mengunggah…</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
      <p className="text-xs text-gray-400">Atau isi URL gambar di bawah.</p>
    </div>
  )
}
