import ReactMarkdown from 'react-markdown'
import { Link } from 'react-router-dom'

type MarkdownProps = {
  children?: string
  openExternalInNewTab?: boolean
}

// Recover raw Markdown links [label](url) if a WYSIWYG editor escaped the brackets or auto-linked the URL.
function normalizeEscapedLinks(source: string): string {
  return source
    .replace(
      /\\\[([^\]]+)\\\]\(\[[^\]]*\]\(([^)]+)\)\)/g,
      (_, label: string, url: string) => `[${label.replace(/\\_/g, '_')}](${url})`
    )
    .replace(
      /\\\[([^\]]+)\\\]\(([^)\s]+)\)/g,
      (_, label: string, url: string) =>
        `[${label.replace(/\\_/g, '_')}](${url.replace(/\\_/g, '_')})`
    )
}

// Site paths (/events) route in-app; everything else opens normally (or in a new tab when requested). Raw HTML is not rendered.
export default function Markdown({ children, openExternalInNewTab = false }: MarkdownProps) {
  if (!children?.trim()) return null
  const content = normalizeEscapedLinks(children)
  return (
    <ReactMarkdown
      components={{
        a: ({ href = '', children }) => {
          if (href.startsWith('/')) return <Link to={href}>{children}</Link>
          if (openExternalInNewTab && !href.startsWith('#')) {
            return (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            )
          }
          return <a href={href}>{children}</a>
        },
      }}
    >
      {content}
    </ReactMarkdown>
  )
}
