import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// (Áreas removidas - não usadas nesta rota)

// GET /api/procedures
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
    }

    const { searchParams } = req.nextUrl
    const search = searchParams.get('search') || ''
    const technology = searchParams.get('technology') || ''
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const skip = (page - 1) * limit

    const where: any = {}

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { technology: { contains: search } },
        { area: { contains: search } },
      ]
    }

    if (technology && technology !== 'Todos') {
      where.technology = technology
    }

    const [procedures, total] = await Promise.all([
      prisma.procedure.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
        include: {
          author: { select: { name: true, id: true } },
        },
      }),
      prisma.procedure.count({ where }),
    ])

    return NextResponse.json({
      procedures,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('[GET /api/procedures]', error)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}

// POST /api/procedures
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
    }

    const body = await req.json()
    const { title, content, area, technology } = body

    if (!title?.trim() || !content || !area?.trim() || !technology?.trim()) {
      return NextResponse.json(
        { error: 'Título, conteúdo, área e tecnologia são obrigatórios.' },
        { status: 400 }
      )
    }

    const userId = (session.user as any).id

    const procedure = await prisma.procedure.create({
      data: {
        title: title.trim(),
        content: typeof content === 'string' ? content : JSON.stringify(content),
        area: area.trim(),
        technology: technology.trim(),
        authorId: userId,
      },
      include: {
        author: { select: { name: true } },
      },
    })

    return NextResponse.json(procedure, { status: 201 })
  } catch (error) {
    console.error('[POST /api/procedures]', error)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
