import { withUserContext } from '@bookrate/db'

/**
 * Public read context: fixed zero UUID + role 'anon'.
 * Masih SET LOCAL ROLE authenticated (lihat withUserContext) sehingga RLS
 * SELECT policy untuk publik (books/reviews) tetap dipatuhi — bukan owner bypass.
 */
export const PUBLIC_VIEWER = {
  sub: '00000000-0000-0000-0000-000000000000',
  role: 'anon',
}

export function withPublicContext<T>(fn: Parameters<typeof withUserContext<T>>[1]): Promise<T> {
  return withUserContext<T>(PUBLIC_VIEWER, fn)
}
