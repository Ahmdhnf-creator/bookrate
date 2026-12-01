export default function ProfileEmpty({
  icon,
  title,
  desc,
  href,
  cta,
  color,
  tint,
  text,
}: {
  icon: string
  title: string
  desc: string
  href: string
  cta: string
  color: string
  tint: string
  text: string
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-md border border-home-outline bg-white p-10 text-center">
      <span
        className={`flex h-14 w-14 items-center justify-center rounded-full bg-home-${tint} text-home-${text}`}
      >
        <span className="material-symbols-outlined text-2xl" aria-hidden="true">
          {icon}
        </span>
      </span>
      <h3 className="font-home-display text-lg font-semibold text-home-dark-text">{title}</h3>
      <p className="max-w-sm text-sm text-home-secondary-text">{desc}</p>
      <a
        href={href}
        className={`mt-2 inline-flex items-center gap-2 rounded bg-home-${color} px-5 py-2.5 text-sm font-medium text-home-${text} hover:opacity-90`}
      >
        {cta}
      </a>
    </div>
  )
}
