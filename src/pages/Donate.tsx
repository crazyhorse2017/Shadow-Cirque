import { donate, settings, useSeo } from '../content'
import Markdown from '../Markdown'

type GivingTier = {
  amount: string
  label: string
  impact: string
  url?: string
}

type NonprofitInfo = {
  statusText?: string
  ein?: string
  taxNotice?: string
}

type DonateConfig = {
  heading: string
  intro: string
  primaryCtaLabel?: string
  donationUrl?: string
  embedUrl?: string
  tiersHeading?: string
  tiers?: GivingTier[]
  waysToGiveHeading?: string
  waysToGive?: string
  nonprofitNote?: string
}

export default function Donate() {
  useSeo('donate')
  const cfg = donate as DonateConfig
  const nonprofit = (settings as { nonprofit?: NonprofitInfo }).nonprofit
  const tiers = (cfg.tiers ?? []).filter((t) => t.amount?.trim() && t.label?.trim())
  const hasEmbed = Boolean(cfg.embedUrl?.trim())
  const hasUrl = Boolean(cfg.donationUrl?.trim())

  return (
    <section className="prose" style={{ maxWidth: '52rem' }}>
      <h1>{cfg.heading}</h1>
      <Markdown>{cfg.intro}</Markdown>

      {hasUrl && (
        <div style={{ margin: '1.75rem 0 2rem' }}>
          <a
            className="button home-cta-primary"
            href={cfg.donationUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {cfg.primaryCtaLabel?.trim() || 'Donate now'}
          </a>
        </div>
      )}

      {tiers.length > 0 && (
        <section style={{ marginTop: '2.5rem' }}>
          <h2>{cfg.tiersHeading?.trim() || 'Your impact'}</h2>
          <ul
            style={{
              listStyle: 'none',
              padding: 0,
              margin: '1.25rem 0 0',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {tiers.map((tier) => (
              <li
                key={`${tier.amount}-${tier.label}`}
                style={{
                  padding: '1.25rem',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '4px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-display), Georgia, serif',
                    fontSize: '1.85rem',
                    color: 'var(--accent)',
                    lineHeight: 1.1,
                  }}
                >
                  {tier.amount}
                </span>
                <strong style={{ fontSize: '1.05rem' }}>{tier.label}</strong>
                {tier.impact?.trim() && (
                  <p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
                    {tier.impact}
                  </p>
                )}
                {(tier.url?.trim() || hasUrl) && (
                  <a
                    href={tier.url?.trim() || cfg.donationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ marginTop: 'auto', paddingTop: '0.5rem', fontSize: '0.9rem' }}
                  >
                    Give {tier.amount} →
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {hasEmbed && (
        <section style={{ marginTop: '2.75rem' }}>
          <iframe
            src={cfg.embedUrl}
            title="Donation form"
            loading="lazy"
            style={{
              width: '100%',
              minHeight: '620px',
              border: '1px solid var(--border)',
              borderRadius: '4px',
              background: 'var(--surface)',
            }}
          />
        </section>
      )}

      {cfg.waysToGive?.trim() && (
        <section style={{ marginTop: '2.75rem', paddingTop: '1.75rem', borderTop: '1px solid var(--border)' }}>
          <h2>{cfg.waysToGiveHeading?.trim() || 'Other ways to support'}</h2>
          <Markdown>{cfg.waysToGive}</Markdown>
        </section>
      )}

      {(nonprofit?.ein?.trim() || nonprofit?.statusText?.trim() || cfg.nonprofitNote?.trim()) && (
        <aside
          style={{
            marginTop: '2.5rem',
            padding: '1.25rem 1.5rem',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '4px',
            fontSize: '0.92rem',
          }}
        >
          <p className="muted" style={{ margin: 0 }}>
            {[
              nonprofit?.statusText?.trim(),
              nonprofit?.ein?.trim() ? `EIN: ${nonprofit.ein.trim()}` : '',
              nonprofit?.taxNotice?.trim() || cfg.nonprofitNote?.trim(),
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </aside>
      )}
    </section>
  )
}