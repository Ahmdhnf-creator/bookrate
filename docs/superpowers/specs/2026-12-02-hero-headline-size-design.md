# Hero headline white + larger again — design

## Intent & why
`Thousands of books are waiting to be discovered.` h1 **text-white + perbesar lagi**.

## Approaches
- **A (dipilih):** `text-5xl md:text-7xl` + `text-white` + `md:leading-tight`.
- B no-op `text-4xl md:text-6xl` — tidak satisfy.
- C `lg:text-8xl` — terlalu ekstra.

## Goals / non-goals / anti-goals
- Goal: h1 white + `text-5xl md:text-7xl`.
- Non-goal: background/overlay/subtitle/layout/content change; no visual claim.
- Anti-goal: extra size variants; DB/API/dep.

## Constraints & keputusan
- retain `font-home-display font-bold leading-tight md:leading-tight md:tracking-[-0.5px]`; text-white.
- current `text-4xl md:text-6xl`→`text-5xl md:text-7xl`.
- update `hero-section-background.test.ts`; TDD; native verify; `next-env` restored.
