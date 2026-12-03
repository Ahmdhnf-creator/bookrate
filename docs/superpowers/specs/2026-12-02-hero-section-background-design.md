# Hero Section background + headline — design

## Intent & why
User memilih **A** dan menambah: background hero memakai aset `docs/design/mentahan/Perpustakaan Hangat di Balik Jendela Arkuas.png`; **headline `h1` warna putih + lebih besar** untuk kontras.

## Approaches
- **A (dipilih):** salin aset ke `apps/web/public`, ganti `backgroundImage`, pertahankan overlay + layout; `h1 text-white` + `text-4xl md:text-6xl`.
- B: ubah overlay ringan — ditolak.
- C: pindahkan raw asset — ditolak.

## Goals / non-goals / anti-goals
- Goal: `/Perpustakaan%20Hangat%20di%20Balik%20Jendela%20Arkuas.png`; `h1` `text-white`; `text-4xl md:text-6xl`; no visual regression to other hero content.
- Non-goal: change `/baner hero.png`, overlay, typography aside h1, layout, text content, DB/API, new dep, visual render check.
- Anti-goal: fake image; claim pixel-perfect; delete raw design; touch Novel Series.

## Constraints & keputusan
- Asset exact `Perpustakaan Hangat di Balik Jendela Arkuas.png`; copy not move; raw remains; `apps/web/public`; 1942×809 PNG.
- `bg-cover bg-center`, overlay `from-home-deep-navy/85 via-home-deep-sapphire/75 to-home-deep-navy/70`, `bg-home-deep-navy` unchanged.
- `h1` currently `text-home-cream md:text-5xl md:leading-[64px]`; change to `text-white text-4xl md:text-6xl md:leading-tight`; retain `font-home-display font-bold leading-tight md:tracking-[-0.5px]`.
- No image input/pixel-perfect claim; file path + dimensions + build verified.
- TDD source-scan + `existsSync`; `hero-section` only; native verification; `next-env` restored.

## Left to builder
No other changes.
