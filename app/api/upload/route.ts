import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

// POST /api/upload
// Endpoint consumido pelo plugin Image do Editor.js
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: 0, message: 'Não autenticado.' }, { status: 401 })
    }

    const formData = await req.formData()
    const file = formData.get('image') as File | null

    if (!file) {
      return NextResponse.json({ success: 0, message: 'Nenhum arquivo enviado.' }, { status: 400 })
    }

    // Validação de tipo
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { success: 0, message: 'Tipo de arquivo não permitido.' },
        { status: 400 }
      )
    }

    // Validação de tamanho (10MB máx)
    const MAX_SIZE = 10 * 1024 * 1024
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { success: 0, message: 'Arquivo muito grande. Máximo: 10MB.' },
        { status: 400 }
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Gera nome único e seguro
    const ext = path.extname(file.name).toLowerCase()
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`

    // Garante que o diretório existe
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    await mkdir(uploadsDir, { recursive: true })

    const filePath = path.join(uploadsDir, safeName)
    await writeFile(filePath, buffer)

    // Retorna no formato exato esperado pelo Editor.js Image Plugin
    return NextResponse.json({
      success: 1,
      file: {
        url: `/uploads/${safeName}`,
        name: file.name,
        size: file.size,
      },
    })
  } catch (error) {
    console.error('[POST /api/upload]', error)
    return NextResponse.json(
      { success: 0, message: 'Erro ao processar upload.' },
      { status: 500 }
    )
  }
}
