import { Fragment, useEffect, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { customPages, resolveBlockOrder } from '../content'
import { CroppedImage } from '../components/CroppedImage'
import Markdown from '../Markdown'
import NotFound from './NotFound'

const DEFAULT_CUSTOM_PAGE_ORDER = ['header', 'image', 'body']

export default function CustomPage() {
  const { slug = '' } = useParams()
  const page = customPages.find((item) => item.slug === slug.toLowerCase())

  useEffect(() => {
    if (!page) return
    document.title = page.seoTitle?.trim() || page.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.seoDescription?.trim() || page.description || '')
  }, [page])

  if (!page) return <NotFound />

  const order = resolveBlockOrder(page.layoutOrder, DEFAULT_CUSTOM_PAGE_ORDER)
  const blocks: Record<string, ReactNode> = {
    header: (
      <>
        <h1>{page.title}</h1>
        {page.description && <p className="muted">{page.description}</p>}
      </>
    ),
    image: page.image ? (
      <CroppedImage src={page.image} crop={page.imageCrop} defaultAlt={page.title} className="wide" />
    ) : null,
    body: <Markdown>{page.body}</Markdown>,
  }

  return (
    <section className="prose">
      {order.map((blockId) => (
        <Fragment key={blockId}>{blocks[blockId]}</Fragment>
      ))}
    </section>
  )
}
