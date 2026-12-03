# Carousel two rows + horizontal scroll — design

## Intent & why
**Most Popular** & **Last Evaluated** homepage `BookCarousel` sekarang 1 baris horizontal scroll. User memilih **A**: **2 baris vertikal**, tetap scroll horizontal; kolom berisi dua buku.

## Approaches
- **A (dipilih):** `BookCarousel` `flex`→`grid grid-flow-col grid-rows-2 auto-cols-[14rem] sm:auto-cols-[15rem]` + `snap-x snap-mandatory overflow-x-auto`.
- B separate prop — ditolak.
- C no horizontal scroll — ditolak.

## Goals / non-goals / anti-goals
- Goal: 2 rows + horizontal scroll; `scrollBy` existing buttons; no data change; no visual claim.
- Non-goal: sort/ranking/limit/cards/home order/DB/API/dep.
- Anti-goal: fake books; lose scroll; one-row; extra component.

## Constraints & keputusan
- `apps/web/src/components/book-carousel.tsx` only; applies both callers `Most Popular` + `Last Evaluated`.
- `no-scrollbar snap-x snap-mandatory gap-6 overflow-x-auto pb-2`.
- `grid-flow-col`, `grid-rows-2`, `auto-cols-[14rem] sm:auto-cols-[15rem]`, retain child `w-56 shrink-0 snap-center sm:w-60`.
- `Most Popular` + `Last Evaluated` `limit 12`, `rankedBooks`, `cards` unchanged.
- TDD source-scan; native verify; `next-env` restored.
