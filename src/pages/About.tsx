import { about, useSeo } from '../content'
import Markdown from '../Markdown'

export default function About() {
  useSeo('about')
  return (
    <section className="prose">
      <h1>{about.heading}</h1>
      {about.image && <img className="wide" src={about.image} alt="" />}
      <Markdown>{about.body}</Markdown>
      {about.members.length > 0 && (
        <>
          <h2>{about.membersHeading}</h2>
          <ul className="members">
            {about.members.map((m) => (
              <li key={m.name} className="card">
                {m.photo && <img src={m.photo} alt={m.name} />}
                <strong>{m.name}</strong>
                <span className="muted">{m.role}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
