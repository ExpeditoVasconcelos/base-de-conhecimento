interface Block {
  id?: string
  type: string
  data: any
}

interface EditorContent {
  time?: number
  blocks: Block[]
  version?: string
}

function renderBlock(block: Block, i: number): string {
  switch (block.type) {
    case 'header': {
      const tag = `h${block.data.level || 2}`
      return `<${tag}>${block.data.text}</${tag}>`
    }
    case 'paragraph': {
      return `<p>${block.data.text}</p>`
    }
    case 'list': {
      const tag = block.data.style === 'ordered' ? 'ol' : 'ul'
      const items = (block.data.items as string[])
        .map((item) => `<li>${item}</li>`)
        .join('')
      return `<${tag}>${items}</${tag}>`
    }
    case 'code': {
      const escaped = block.data.code
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
      return `<pre><code>${escaped}</code></pre>`
    }
    case 'image': {
      const { url, caption, withBorder, withBackground, stretched } = block.data.file
        ? { url: block.data.file.url, ...block.data }
        : block.data
      const src = block.data.file?.url || url || ''
      const cap = block.data.caption || ''
      return `<figure style="text-align:center">
        <img src="${src}" alt="${cap}" style="${stretched ? 'width:100%' : 'max-width:100%'}" />
        ${cap ? `<figcaption style="color:#8b949e;font-size:0.85em;margin-top:6px">${cap}</figcaption>` : ''}
      </figure>`
    }
    case 'delimiter': {
      return '<hr class="divider" style="margin:1.5rem 0" />'
    }
    case 'quote': {
      return `<blockquote style="border-left:3px solid #1E3A8A;padding-left:1rem;color:#8b949e;font-style:italic;margin:1rem 0">
        <p>${block.data.text}</p>
        ${block.data.caption ? `<cite style="font-size:0.85em">${block.data.caption}</cite>` : ''}
      </blockquote>`
    }
    default:
      return ''
  }
}

export function EditorRenderer({ content }: { content: string }) {
  let parsed: EditorContent | null = null

  try {
    parsed = typeof content === 'string' ? JSON.parse(content) : content
  } catch {
    // Fallback: render as plain text
    return (
      <div className="rendered-content">
        <p>{content}</p>
      </div>
    )
  }

  if (!parsed || !parsed.blocks?.length) {
    return (
      <div className="rendered-content">
        <p className="text-secondary italic">Sem conteúdo.</p>
      </div>
    )
  }

  const html = parsed.blocks.map(renderBlock).join('\n')

  return (
    <div
      className="rendered-content"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
