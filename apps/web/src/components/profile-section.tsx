const STYLES: Record<string, { bar: string; badge: string; badgeText: string }> = {
  blue: {
    bar: 'bg-home-blue',
    badge: 'bg-home-blue-soft',
    badgeText: 'text-home-on-blue-soft',
  },
  coral: {
    bar: 'bg-home-coral',
    badge: 'bg-home-coral-soft',
    badgeText: 'text-home-on-coral-soft',
  },
  yellow: {
    bar: 'bg-home-yellow',
    badge: 'bg-home-yellow-soft',
    badgeText: 'text-home-on-yellow-soft',
  },
  pink: {
    bar: 'bg-home-pink',
    badge: 'bg-home-pink-soft',
    badgeText: 'text-home-on-pink-soft',
  },
  turquoise: {
    bar: 'bg-home-turquoise',
    badge: 'bg-home-turquoise-soft',
    badgeText: 'text-home-on-turquoise-soft',
  },
}

export default function ProfileSection({
  title,
  subtitle,
  countLabel,
  color,
  children,
}: {
  title: string
  subtitle: string
  countLabel: string
  color: string
  children: React.ReactNode
}) {
  const s = (STYLES[color] ?? STYLES.blue) as NonNullable<(typeof STYLES)[string]>
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={`h-7 w-3 rounded-full ${s.bar}`} />
          <div>
            <h2 className="font-home-display text-xl font-semibold text-home-dark-text md:text-2xl">
              {title}
            </h2>
            <p className="mt-1 text-sm text-home-secondary-text">{subtitle}</p>
          </div>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium tabular-nums ${s.badge} ${s.badgeText}`}
        >
          {countLabel}
        </span>
      </div>
      {children}
    </section>
  )
}
