import { Link } from 'react-router-dom'
import type { LegalBlock, LegalSection } from '@/data/legalContent'

type LegalDocumentProps = {
  eyebrow?: string
  title: string
  lastUpdated: string
  sections: LegalSection[]
  /** Short cross-link shown under the title (e.g. link to the other policy). */
  crossLink?: { label: string; to: string }
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function Block({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case 'p':
      return <p className="mt-3">{block.text}</p>
    case 'h3':
      return (
        <h3 className="mt-6 font-heading text-lg font-semibold text-charcoal">{block.text}</h3>
      )
    case 'ul':
      return (
        <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-gold">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )
    case 'pLink':
      return (
        <p className="mt-3">
          {block.before}
          <Link to={block.to} className="font-semibold text-gold-deep underline-offset-4 hover:underline">
            {block.linkText}
          </Link>
          {block.after}
        </p>
      )
    case 'contact':
      return (
        <address className="mt-4 space-y-1.5 rounded-xl border border-parchment bg-white p-5 not-italic shadow-[0_4px_24px_rgba(26,18,8,0.05)]">
          {block.lines.map((line, i) => (
            <p key={`${line.label ?? 'line'}-${i}`}>
              {line.label ? <span className="font-semibold text-bark">{line.label}: </span> : null}
              {line.href ? (
                <a
                  href={line.href}
                  className="text-gold-deep underline-offset-4 hover:underline"
                  {...(line.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {line.value}
                </a>
              ) : (
                <span className={line.label ? '' : 'font-semibold text-charcoal'}>{line.value}</span>
              )}
            </p>
          ))}
        </address>
      )
    default:
      return null
  }
}

export function LegalDocument({
  eyebrow = 'Legal',
  title,
  lastUpdated,
  sections,
  crossLink,
}: LegalDocumentProps) {
  return (
    <main className="mx-auto max-w-3xl px-5 py-14 md:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-deep">{eyebrow}</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold text-charcoal md:text-5xl">{title}</h1>
      <p className="mt-3 text-sm text-stone">Last updated: {lastUpdated}</p>
      {crossLink ? (
        <p className="mt-2 text-sm text-stone">
          See also our{' '}
          <Link to={crossLink.to} className="font-semibold text-gold-deep underline-offset-4 hover:underline">
            {crossLink.label}
          </Link>
          .
        </p>
      ) : null}

      <nav
        aria-label={`${title} contents`}
        className="mt-8 rounded-xl border border-parchment bg-white p-5 shadow-[0_4px_24px_rgba(26,18,8,0.05)]"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-bark">Contents</p>
        <ol className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
          {sections.map((section) => (
            <li key={section.title}>
              <a
                href={`#${slugify(section.title)}`}
                className="text-stone transition hover:text-gold-deep"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-10 space-y-10 text-sm leading-relaxed text-stone md:text-base">
        {sections.map((section) => (
          <section key={section.title} id={slugify(section.title)} className="scroll-mt-28">
            <h2 className="font-heading text-xl font-semibold text-charcoal md:text-2xl">
              {section.title}
            </h2>
            {section.blocks.map((block, i) => (
              <Block key={`${section.title}-${i}`} block={block} />
            ))}
          </section>
        ))}
      </div>
    </main>
  )
}
