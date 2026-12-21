import { Link } from 'react-router-dom'
import { programs, useSeo } from '../content'
import Markdown from '../Markdown'

type ImpactStat = {
  value: string
  label: string
}

type ProgramItem = {
  title: string
  audience?: string
  description: string
  image?: string
}

type ProgramsConfig = {
  heading: string
  intro: string
  impactHeading?: string
  impactStats?: ImpactStat[]
  programsHeading?: string
  items?: ProgramItem[]
  grantCtaHeading?: string
  grantCtaBody?: string
  grantCtaLabel?: string
  grantCtaUrl?: string
}

export default function Programs() {
  useSeo('programs')
  const cfg = programs as ProgramsConfig
  const stats = (cfg.impactStats ?? []).filter((s) => s.value?.trim() && s.label?.trim())
  const items = (cfg.items ?? []).filter((p) => p.title?.trim())
  const ctaUrl = cfg.grantCtaUrl?.trim() || '/contact'
  const isExternal = /^https?:\/\//i.test(ctaUrl)

  return (
    <section className="prose" style={{ maxWidth: '52rem' }}>
      <h1>{cfg.heading}</h1>
      <Markdown>{cfg.intro}</Markdown>

      {stats.length > 0 && (
        <section style={{ marginTop: '2.5rem' }}>
          <h2>{cfg.impactHeading?.trim() || 'Community Impact'}</h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
              gap: '1rem',
              marginTop: '1rem',
            }}
          >
            {stats.map((stat) => (
              <div
                key={`${stat.value}-${stat.label}`}
                style={{
                  padding: '1.15rem',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '4px',
                }}
              >
                <span
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-display), Georgia, serif',
                    fontSize: '2rem',
                    color: 'var(--accent)',
                    lineHeight: 1.1,
                  }}
                >
                  {stat.value}
                </span>
                <span className="muted" style={{ fontSize: '0.9rem' }}>
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {items.length > 0 && (
        <section style={{ marginTop: '2.75rem' }}>
          <h2>{cfg.programsHeading?.trim() || 'Our Programs'}</h2>
          <div style={{ display: 'grid', gap: '1.5rem', marginTop: '1.25rem' }}>
            {items.map((item) => (
              <article
                key={item.title}
                style={{
                  padding: '1.5rem',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '4px',
                }}
              >
                {item.image?.trim() && (
                  <img
                    src={item.image}
                    alt={item.title}
                    style={{
                      width: '100%',
                      maxHeight: '260px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                      marginBottom: '1rem',
                    }}
                  />
                )}
                <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.45rem' }}>{item.title}</h3>
                {item.audience?.trim() && (
                  <p className="muted" style={{ margin: '0 0 0.75rem', fontSize: '0.92rem', fontStyle: 'italic' }}>
                    {item.audience}
                  </p>
                )}
                <Markdown>{item.description}</Markdown>
              </article>
            ))}
          </div>
        </section>
      )}

      {(cfg.grantCtaHeading?.trim() || cfg.grantCtaBody?.trim()) && (
        <section
          style={{
            marginTop: '3rem',
            padding: '1.75rem',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '4px',
          }}
        >
          {cfg.grantCtaHeading?.trim() && <h2 style={{ marginBottom: '0.6rem' }}>{cfg.grantCtaHeading}</h2>}
          {cfg.grantCtaBody?.trim() && <Markdown>{cfg.grantCtaBody}</Markdown>}
          <div style={{ marginTop: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
            {isExternal ? (
              <a className="button home-cta-primary" href={ctaUrl} target="_blank" rel="noopener noreferrer">
                {cfg.grantCtaLabel?.trim() || 'Request grant packet'}
              </a>
            ) : (
              <Link className="button home-cta-primary" to={ctaUrl}>
                {cfg.grantCtaLabel?.trim() || 'Request grant packet'}
              </Link>
            )}
            <Link className="home-cta-secondary" to="/donate">
              Support our mission
            </Link>
          </div>
        </section>
      )}
    </section>
  )
}