import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Header } from '@/components/Header'
import { EditorRenderer } from '@/components/EditorRenderer'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import DeleteButton from './DeleteButton'

interface Props {
  params: { id: string }
}

export async function generateMetadata({ params }: Props) {
  const procedure = await prisma.procedure.findUnique({ where: { id: params.id } })
  return {
    title: procedure ? `${procedure.title} — KB Suporte` : 'Procedimento — KB Suporte',
  }
}

export default async function ProcedureViewPage({ params }: Props) {
  const session = await getServerSession(authOptions)

  const procedure = await prisma.procedure.findUnique({
    where: { id: params.id },
    include: { author: { select: { name: true, id: true } } },
  })

  if (!procedure) notFound()

  const userId = (session?.user as any)?.id
  const userRole = (session?.user as any)?.role
  const canEdit = userId === procedure.author.id || userRole === 'admin'

  const timeAgo = formatDistanceToNow(new Date(procedure.updatedAt), {
    addSuffix: true,
    locale: ptBR,
  })

  const createdAt = new Date(procedure.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })

  return (
    <>
      <Header showSearch={false} />

      <main className="pt-14 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-secondary mb-6">
            <Link href="/" className="hover:text-primary transition-colors">Dashboard</Link>
            <span>/</span>
            <span className="text-secondary">{procedure.area}</span>
            <span>/</span>
            <span className="text-primary truncate max-w-[280px]">{procedure.title}</span>
          </nav>

          {/* Header section */}
          <div className="mb-8">
            {/* Tags */}
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-accent/10 text-accent border border-accent/20">
                {procedure.area}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs bg-[#21262d] text-secondary border border-muted">
                {procedure.technology}
              </span>
              {canEdit && (
                <div className="ml-auto flex items-center gap-2">
                  <Link
                    href={`/procedures/${procedure.id}/edit`}
                    id="btn-edit-procedure"
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    Editar
                  </Link>
                  <DeleteButton procedureId={procedure.id} />
                </div>
              )}
            </div>

            {/* Title */}
            <h1 className="text-3xl font-bold text-primary leading-tight mb-4">
              {procedure.title}
            </h1>

            {/* Meta */}
            <div className="flex items-center gap-3 text-xs text-secondary pb-6 border-b border-muted">
              <span>
                por{' '}
                <span className="text-primary/80 font-medium">{procedure.author.name}</span>
              </span>
              <span className="text-muted">·</span>
              <span>publicado em {createdAt}</span>
              <span className="text-muted">·</span>
              <span>atualizado {timeAgo}</span>
            </div>
          </div>

          {/* Content */}
          <EditorRenderer content={procedure.content} />

          {/* Footer */}
          <div className="mt-12 pt-6 border-t border-muted flex items-center justify-between">
            <Link href="/" className="btn-secondary text-xs py-1.5 px-3">
              ← Voltar ao Dashboard
            </Link>
            {canEdit && (
              <Link href={`/procedures/${procedure.id}/edit`} className="btn-primary text-xs py-1.5 px-3">
                <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Editar procedimento
              </Link>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
