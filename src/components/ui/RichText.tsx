'use client'

import { useMemo } from 'react'
import DOMPurify from 'dompurify'

// Descrições novas são HTML (rich text do admin); as antigas são texto puro.
const HTML_TAG = /<\/?(p|br|strong|b|em|i|u|s|strike|h[1-6]|ul|ol|li|blockquote|hr|a|span|div)\b[^>]*>/i

let hooked = false
function ensureLinkHook() {
  if (hooked) return
  hooked = true
  // Links da descrição abrem em outra aba, sem expor a janela de origem.
  DOMPurify.addHook('afterSanitizeAttributes', node => {
    if (node.tagName === 'A') {
      node.setAttribute('target', '_blank')
      node.setAttribute('rel', 'noopener noreferrer')
    }
  })
}

// Texto sem tags (para resumos com limite de linhas).
export function htmlToPlainText(html: string | null | undefined): string {
  if (!html) return ''
  if (!HTML_TAG.test(html)) return html.trim()
  return html
    .replace(/<\/(p|div|li|h[1-6]|blockquote)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

interface RichTextProps {
  html: string | null | undefined
  className?: string
}

export default function RichText({ html, className = '' }: RichTextProps) {
  const safe = useMemo(() => {
    if (!html || !HTML_TAG.test(html) || typeof window === 'undefined') return null
    ensureLinkHook()
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'hr', 'a', 'span'],
      ALLOWED_ATTR: ['href', 'target', 'rel'],
    })
  }, [html])

  if (!html) return null
  if (safe === null) return <p className={`whitespace-pre-line ${className}`}>{html}</p>
  return <div className={`rich-content ${className}`} dangerouslySetInnerHTML={{ __html: safe }} />
}
