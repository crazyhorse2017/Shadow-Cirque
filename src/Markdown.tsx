import ReactMarkdown from 'react-markdown'
import { Link } from 'react-router-dom'

// Site paths (/events) route in-app; everything else opens normally. Raw HTML is not rendered.
export default function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      components={{
        a: ({ href = '', children }) =>
          href.startsWith('/') ? <Link to={href}>{children}</Link> : <a href={href}>{children}</a>,
      }}
    >
      {children}
    </ReactMarkdown>
  )
}
