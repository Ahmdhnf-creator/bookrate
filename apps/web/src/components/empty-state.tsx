import Link from 'next/link'

/** Empty state konsisten + CTA opsional. */
export default function EmptyState({
  message,
  hint,
  actionLabel,
  actionHref,
}: {
  message: string
  hint?: string
  actionLabel?: string
  actionHref?: string
}) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 py-12 text-center">
      <p className="text-gray-600">{message}</p>
      {hint && <p className="mt-1 text-sm text-gray-400">{hint}</p>}
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-4 inline-block rounded-2xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  )
}
