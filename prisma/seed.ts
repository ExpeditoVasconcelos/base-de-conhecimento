import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...')

  // Cria o usuário administrador padrão
  const hashedPassword = await bcrypt.hash('senha123', 12)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@suporte.local' },
    update: {},
    create: {
      email: 'admin@suporte.local',
      name: 'Administrador',
      password: hashedPassword,
      role: 'admin',
    },
  })

  console.log(`✅ Usuário admin criado: ${admin.email}`)

  // Cria um procedimento de exemplo
  await prisma.procedure.upsert({
    where: { id: 'seed-example-001' },
    update: {},
    create: {
      id: 'seed-example-001',
      title: 'Como reiniciar o serviço de rede no Windows',
      area: 'Redes',
      technology: 'Windows',
      authorId: admin.id,
      content: JSON.stringify({
        time: Date.now(),
        blocks: [
          {
            id: 'heading1',
            type: 'header',
            data: { text: 'Problema', level: 2 },
          },
          {
            id: 'paragraph1',
            type: 'paragraph',
            data: {
              text: 'O usuário não consegue acessar a rede após atualização do sistema.',
            },
          },
          {
            id: 'heading2',
            type: 'header',
            data: { text: 'Solução', level: 2 },
          },
          {
            id: 'list1',
            type: 'list',
            data: {
              style: 'ordered',
              items: [
                'Abrir o <b>Prompt de Comando</b> como Administrador.',
                'Executar o comando abaixo para resetar o adaptador de rede.',
                'Reiniciar o computador.',
              ],
            },
          },
          {
            id: 'code1',
            type: 'code',
            data: {
              code: 'netsh int ip reset\nnetsh winsock reset\nipconfig /flushdns\nipconfig /release\nipconfig /renew',
            },
          },
        ],
        version: '2.30.2',
      }),
    },
  })

  console.log('✅ Procedimento de exemplo criado.')
  console.log('')
  console.log('─────────────────────────────────────')
  console.log('  Acesso inicial:')
  console.log('  Email:  admin@suporte.local')
  console.log('  Senha:  senha123')
  console.log('─────────────────────────────────────')
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
