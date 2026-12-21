import { about, settings, useSeo } from '../content'
import Markdown from '../Markdown'

type Member = {
  name: string
  role?: string
  bio?: string
  instagram?: string
  website?: string
  photo?: string
}

type Sponsor = {
  name: string
  logo: string
  url?: string
}

type AboutConfig = {
  heading: string
  mission?: string
  image?: string
  body: string
  membersHeading: string
  membersLayout?: 'programme' | 'grid'
  members: Member[]
  sponsorsHeading?: string
  sponsors?: Sponsor[]
}

function normalizeInstagram(val: string) {
  const trimmed = val.trim()
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  const handle = trimmed.replace(/^@/, '')
  return `https://instagram.com/${handle}`
}

export default function About() {
  useSeo('about')
  const cfg = about as AboutConfig
  const layout = cfg.membersLayout ?? 'programme'
  const sponsors = (cfg.sponsors ?? []).filter((s) => s.name?.trim() && s.logo?.trim())

  return (
    <section className="prose">
      <h1>{cfg.heading}</h1>
      {cfg.mission && <p className="mission">{cfg.mission}</p>}
      {cfg.image && <img className="wide" src={cfg.image} alt="" />}
      <Markdown>{cfg.body}</Markdown>
      {(() => {
  const np = (settings as { nonprofit?: { statusText?: string; ein?: string; taxNotice?: string } }).nonprofit
  if (!np?.statusText?.trim() && !np?.ein?.trim() && !np?.taxNotice?.trim()) return null
  return (
    <aside
      style={{
        margin: '1.75rem 0 2.25rem',
        padding: '1.15rem 1.4rem',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '4px',
        fontSize: '0.94rem',
      }}
    >
      {np.statusText?.trim() && (
        <p style={{ margin: '0 0 0.25rem', fontWeight: 600, color: 'var(--primary-text)' }}>
          {np.statusText}
          {np.ein?.trim() ? ` · EIN: ${np.ein}` : ''}
        </p>
      )}
      {!np.statusText?.trim() && np.ein?.trim() && (
        <p style={{ margin: '0 0 0.25rem', fontWeight: 600, color: 'var(--primary-text)' }}>
          EIN: {np.ein}
        </p>
      )}
      {np.taxNotice?.trim() && (
        <p className="muted" style={{ margin: 0 }}>
          {np.taxNotice}
        </p>
      )}
    </aside>
  )
})()}

      {cfg.members.length > 0 && (
        <>
          <h2>{cfg.membersHeading}</h2>
          {layout === 'grid' ? (
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: '1.5rem 0 0',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                gap: '1.5rem',
              }}
            >
              {cfg.members.map((m) => (
                <li
                  key={m.name}
                  style={{
                    padding: '1.25rem',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '4px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.6rem',
                  }}
                >
                  {m.photo && (
                    <img
                      src={m.photo}
                      alt={m.name}
                      style={{
                        width: '100%',
                        aspectRatio: '1',
                        objectFit: 'cover',
                        borderRadius: '4px',
                      }}
                    />
                  )}
                  <div>
                    <strong style={{ display: 'block', fontFamily: 'var(--font-display), Georgia, serif', fontSize: '1.25rem' }}>
                      {m.name}
                    </strong>
                    {m.role && <span className="muted" style={{ fontSize: '0.92rem', fontStyle: 'italic' }}>{m.role}</span>}
                  </div>
                  {m.bio?.trim() && <p style={{ margin: 0, fontSize: '0.92rem' }}>{m.bio}</p>}
                  {(m.instagram?.trim() || m.website?.trim()) && (
                    <div style={{ display: 'flex', gap: '0.9rem', fontSize: '0.88rem', marginTop: 'auto' }}>
                      {m.instagram?.trim() && (
                        <a href={normalizeInstagram(m.instagram)} target="_blank" rel="noopener noreferrer">
                          Instagram
                        </a>
                      )}
                      {m.website?.trim() && (
                        <a href={m.website} target="_blank" rel="noopener noreferrer">
                          Website
                        </a>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <ul className="cast">
              {cfg.members.map((m) => (
                <li key={m.name}>
                  <span className="cast-role">{m.role}</span>
                  <span className="leader" aria-hidden="true" />
                  <span className="cast-name">
                    {m.photo && <img src={m.photo} alt="" />}
                    {m.name}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {sponsors.length > 0 && (
        <section style={{ marginTop: '3.5rem', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
          <h2>{cfg.sponsorsHeading?.trim() || 'Partners & Sponsors'}</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1.5rem 2.5rem' }}>
            {sponsors.map((s) => {
              const img = (
                <img
                  src={s.logo}
                  alt={s.name}
                  title={s.name}
                  style={{ maxHeight: '48px', width: 'auto', objectFit: 'contain', opacity: 0.85 }}
                />
              )
              return s.url?.trim() ? (
                <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer">
                  {img}
                </a>
              ) : (
                <span key={s.name}>{img}</span>
              )
            })}
          </div>
        </section>
      )}
    </section>
  )
}