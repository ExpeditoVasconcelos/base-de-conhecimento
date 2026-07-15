import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface Procedure {
  id: string
  title: string
  area: string
  technology: string
  updatedAt: string
  createdAt: string
  author: { name: string }
}

interface ProcedureCardProps {
  procedure: Procedure
  index: number
}

export function ProcedureCard({ procedure, index }: ProcedureCardProps) {
  const timeAgo = formatDistanceToNow(new Date(procedure.updatedAt), {
    addSuffix: true,
    locale: ptBR,
  })

  return (
    <Link
      href={`/procedures/${procedure.id}`}
      id={`procedure-${procedure.id}`}
      className="group flex items-start gap-4 px-4 py-3.5 border-b border-muted hover:bg-card/60 transition-colors duration-150"
    >
      {/* Number */}
      <span className="text-secondary text-sm font-mono w-6 text-right shrink-0 mt-0.5 select-none">
        {index}
      </span>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h2 className="text-primary font-semibold text-[15px] leading-snug group-hover:text-accent transition-colors duration-150 truncate">
          {procedure.title}
        </h2>
        <div className="flex items-center gap-1.5 mt-1.5 text-xs text-secondary flex-wrap">
          <span className="px-1.5 py-0.5 rounded bg-accent/10 text-accent font-medium border border-accent/20">
            {procedure.area}
          </span>
          <span className="text-muted">·</span>
          <span className="px-1.5 py-0.5 rounded bg-[#21262d] text-secondary border border-muted">
            {procedure.technology}
          </span>
          <span className="text-muted">·</span>
          <span>por <span className="text-primary/70">{procedure.author.name}</span></span>
          <span className="text-muted">·</span>
          <span>atualizado {timeAgo}</span>
        </div>
      </div>

      {/* Arrow */}
      <svg
        className="text-muted group-hover:text-secondary transition-colors shrink-0 mt-1"
        width="14" height="14" fill="none" viewBox="0 0 24 24"
        stroke="currentColor" strokeWidth="2"
      >
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    </Link>
  )
}
