# Shrink logos again — design

## Intent & why
User setuju. Logo kebesaran everywhere; shrink again.

## Scope
- `Navbar` `/logo-black.png`: `h-9 w-auto max-w-[10rem]`→`h-7 w-auto max-w-[7rem]`.
- `Footer` `/logo-white.png`: `h-8 w-auto max-w-[9rem]`→`h-6 w-auto max-w-[6rem]`.
- `Navbar` `avatarUrl ?? '/logo-black.png'` fallback: `h-7 w-7`→`h-6 w-6`; actual `avatarUrl` unaffected, `object-cover` unaffected.
- no `Readora`, `Readora` font, header h-16, `gap`, `object-contain`, `alt`, public asset, `apps/mobile`, no logo elsewhere.

## Constraints
- `object-contain`, `w-auto`, no DB/API/schema/@bookrate/db/dep, no layout redesign, no visual claim.
- TDD; native verify; `next-env` restored.
