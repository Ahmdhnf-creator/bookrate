export default function ProfileSection({
  title,
  subtitle,
  countLabel,
  color,
  tint,
  text,
  children,
}: {
  title: string
  subtitle: string
  countLabel: string
  color: string
  tint: string
  text: string
  children: React.ReactNode
}) {
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={`h-7 w-3 rounded-full bg-home-${color}`} />
          <div>
            <h2 className="font-home-display text-xl font-semibold text-home-dark-text md:text-2xl">
              {title}
            </h2>
            <p className="mt-1 text-sm text-home-secondary-text">{subtitle}</p>
          </div>
        </div>
        <span
          className={`rounded-full bg-home-${tint} px-3 py-1 text-xs font-medium tabular-nums text-home-${text}`}
        >
          {countLabel}
        </span>
      </div>
      {children}
    </section>
  )
}
