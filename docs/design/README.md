# Desain utama (home `/`)

Folder ini tempat kamu menaruh **desain utama tampilan utama** + **mentahan-mentahan**
yang nanti diimplementasi ke dalam desain utama. Belum ada perubahan kode sampai
kita **brainstorming → rencana disetujui → TDD**.

## Struktur

```
docs/design/
├── utama/        ← desain UTAMA (final target)
│   └── (taruh file di sini)
└── mentahan/     ← mentahan/raw material/draft/referensi
    └── (taruh file di sini)
```

## Boleh ditaruh apa

- **Gambar**: `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.svg`
  (agent punya tool `read` yang **membuka gambar** langsung.)
- **PDF** `.pdf`
- **HTML** (`.html`), **Markdown** (`.md`)
- **Teks terstruktur** (`.txt`/`.md`): urutan section, header, kartu, tombol,
  grid kolom, warna, spacing, state kosong, mobile vs desktop.
- Taruh desain utama di `utama/`; taruh mentahan/referensi di `mentahan/`.

## Sesudahnya

Beri tahu agent **path file** (mis. `docs/design/utama/home.png` atau
`docs/design/mentahan/...`), atau tempel teksnya langsung di chat. Agent akan
membacanya, menanyakan klarifikasi singkat kalau perlu, lalu **tidak menulis
kode sampai kamu setuju rencananya**.

## Catatan gaya (repo kalem)

Palet hangat lembut + sage `#5c7c6e`, latar `#f8f6f2`, teks `#292524`,
border `#e7e3dd`, sudut lembut, minim outline (lihat `apps/web/app/globals.css`).
Desainmu boleh mengubah, tinggal sebutkan.
