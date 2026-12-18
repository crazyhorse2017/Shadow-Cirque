import { contact, useSeo } from '../content'
import Markdown from '../Markdown'

export default function Contact() {
  useSeo('contact')
  return (
    <section className="prose">
      <h1>{contact.heading}</h1>
      <Markdown>{contact.body}</Markdown>
    </section>
  )
}
