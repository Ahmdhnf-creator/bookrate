const STYLES: Record<
  string,
  { chip: string; chipText: string; button: string; buttonText: string }
> = {
  blue: {
    chip: 'bg-home-blue-soft',
    chipText: 'text-home-on-blue-soft',
    button: 'bg-home-blue',
    buttonText: 'text-home-on-secondary',
  },
  coral: {
    chip: 'bg-home-coral-soft',
    chipText: 'text-home-on-coral-soft',
    button: 'bg-home-coral',
    buttonText: 'text-home-on-coral-soft',
  },
  yellow: {
    chip: 'bg-home-yellow-soft',
    chipText: 'text-home-on-yellow-soft',
    button: 'bg-home-yellow',
    buttonText: 'text-home-on-accent',
  },
  pink: {
    chip: 'bg-home-pink-soft',
    chipText: 'text-home-on-pink-soft',
    button: 'bg-home-pink',
    buttonText: 'text-home-on-pink-soft',
  },
  turquoise: {
    chip: 'bg-home-turquoise-soft',
    chipText: 'text-home-on-turquoise-soft',
    button: 'bg-home-turquoise',
    buttonText: 'text-home-on-turquoise-soft',
  },
}

export default function ProfileEmpty({
  icon,
  title,
  desc,
  href,
  cta,
  color,
}: {
  icon: string
  title: string
  desc: string
  href: string
  cta: string
  color: string
}) {
  const s = (STYLES[color] ?? STYLES.blue) as NonNullable<(typeof STYLES)[string]>
  return (
    <div className="flex flex-col items-center gap-3 rounded-md border border-home-outline bg-white p-10 text-center">
      <span
        className={`flex h-14 w-14 items-center justify-center rounded-full ${s.chip} ${s.chipText}`}
      >
        <span className="material-symbols-outlined text-2xl" aria-hidden="true">
          {icon}
        </span>
      </span>
      <h3 className="font-home-display text-lg font-semibold text-home-dark-text">{title}</h3>
      <p className="max-w-sm text-sm text-home-secondary-text">{desc}</p>
      <a
        href={href}
        className={`mt-2 inline-flex items-center gap-2 rounded px-5 py-2.5 text-sm font-medium hover:opacity-90 ${s.button} ${s.buttonText}`}
      >
        {cta}
      </a>
    </div>
  )
}
