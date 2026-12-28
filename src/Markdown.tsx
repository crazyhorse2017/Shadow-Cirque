import ReactMarkdown from 'react-markdown'
import { Link } from 'react-router-dom'

type MarkdownProps = {
  children: string
  openExternalInNewTab?: boolean
}

// Site paths (/events) route in-app; everything else opens normally (or in a new tab when requested). Raw HTML is not rendered.
export default function Markdown({ children, openExternalInNewTab = false }: MarkdownProps) {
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
      {children}
    </ReactMarkdown>
  )
}
