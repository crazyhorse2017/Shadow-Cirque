import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { customPages } from '../content'
import Markdown from '../Markdown'
import NotFound from './NotFound'

export default function CustomPage() {
  const { slug = '' } = useParams()
  const page = customPages.find((item) => item.slug === slug.toLowerCase())

  useEffect(() => {
    if (!page) return
    document.title = page.seoTitle?.trim() || page.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.seoDescription?.trim() || page.description || '')
  }, [page])

  if (!page) return <NotFound />

  return (
    <section className="prose">
      <h1>{page.title}</h1>
      {page.description && <p className="muted">{page.description}</p>}
      <Markdown>{page.body}</Markdown>
    </section>
  )
}
