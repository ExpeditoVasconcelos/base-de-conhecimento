import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/procedures/[id]
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
    }

    const procedure = await prisma.procedure.findUnique({
      where: { id: params.id },
      include: { author: { select: { name: true, id: true } } },
    })

    if (!procedure) {
      return NextResponse.json({ error: 'Procedimento não encontrado.' }, { status: 404 })
    }

    return NextResponse.json(procedure)
  } catch (error) {
    console.error('[GET /api/procedures/[id]]', error)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}

// PUT /api/procedures/[id]
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userRole = (session.user as any).role

    const existing = await prisma.procedure.findUnique({
      where: { id: params.id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Procedimento não encontrado.' }, { status: 404 })
    }

    if (existing.authorId !== userId && userRole !== 'admin') {
      return NextResponse.json({ error: 'Sem permissão para editar.' }, { status: 403 })
    }

    const body = await req.json()
    const { title, content, area, technology } = body

    const updated = await prisma.procedure.update({
      where: { id: params.id },
      data: {
        ...(title && { title: title.trim() }),
        ...(content && {
          content: typeof content === 'string' ? content : JSON.stringify(content),
        }),
        ...(area && { area: area.trim() }),
        ...(technology && { technology: technology.trim() }),
      },
      include: { author: { select: { name: true } } },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('[PUT /api/procedures/[id]]', error)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}

// DELETE /api/procedures/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userRole = (session.user as any).role

    const existing = await prisma.procedure.findUnique({
      where: { id: params.id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Procedimento não encontrado.' }, { status: 404 })
    }

    if (existing.authorId !== userId && userRole !== 'admin') {
      return NextResponse.json({ error: 'Sem permissão para deletar.' }, { status: 403 })
    }

    await prisma.procedure.delete({ where: { id: params.id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[DELETE /api/procedures/[id]]', error)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
