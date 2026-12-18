import { about, useSeo } from '../content'
import Markdown from '../Markdown'

export default function About() {
  useSeo('about')
  return (
    <section className="prose">
      <h1>{about.heading}</h1>
      {about.mission && <p className="mission">{about.mission}</p>}
      {about.image && <img className="wide" src={about.image} alt="" />}
      <Markdown>{about.body}</Markdown>
      {about.members.length > 0 && (
        <>
          <h2>{about.membersHeading}</h2>
          {/* Set like the cast list in a theatre programme: role, leader dots, name. */}
          <ul className="cast">
            {about.members.map((m) => (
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
        </>
      )}
    </section>
  )
}
