# KB // Suporte — Base de Conhecimento

> Sistema interno de base de conhecimento para equipes de TI. Estilo TabNews, tema escuro, rodando 100% local.

## Funcionalidades

- Autenticação segura com NextAuth + senha criptografada (Bcrypt)
- Editor rico com Editor.js (cabeçalhos, listas, blocos de código, imagens locais)
- Busca e filtros por área (Redes, Hardware, Sistemas, Telefonia...)
- Lista estilo TabNews com número sequencial e metadados
- Upload de imagens local — salvo em `public/uploads/`
- Edição e exclusão com controle de autoria
- SQLite local — zero configuração de banco externo

---

## Instalação e Execução

### Pré-requisitos

- **Node.js** v18 ou superior: https://nodejs.org/en/download

### 1. Instalar dependências

```bash
npm install
```

### 2. Criar o banco de dados

```bash
npx prisma db push
```

Isso cria o arquivo `prisma/dev.db` com as tabelas necessárias.

### 3. Popular com dados iniciais (seed)

```bash
npx prisma db seed
```

Isso cria o usuário administrador padrão:

- E-mail: admin@suporte.local
- Senha: senha123

IMPORTANTE: Troque a senha após o primeiro acesso!

### 4. Iniciar o servidor

```bash
npm run dev
```

Acesse em: http://localhost:3000

---

## Estrutura do Projeto

```
base-de-conhecimento/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/   # NextAuth handler
│   │   ├── procedures/           # CRUD de procedimentos
│   │   └── upload/               # Upload de imagens
│   ├── login/                    # Tela de login
│   ├── procedures/
│   │   ├── new/                  # Criar procedimento
│   │   └── [id]/
│   │       ├── page.tsx          # Visualizar
│   │       └── edit/             # Editar
│   ├── globals.css               # Estilos globais + Editor.js dark theme
│   ├── layout.tsx
│   └── page.tsx                  # Dashboard principal
├── components/
│   ├── Header.tsx
│   ├── FilterPills.tsx
│   ├── ProcedureCard.tsx
│   ├── Pagination.tsx
│   ├── EditorJS.tsx              # Editor.js (import dinamico)
│   └── EditorRenderer.tsx        # Renderiza JSON para HTML
├── lib/
│   ├── auth.ts                   # Config NextAuth
│   └── prisma.ts                 # Singleton Prisma Client
├── prisma/
│   ├── schema.prisma             # Modelos: User + Procedure
│   ├── seed.ts                   # Seed do admin
│   └── dev.db                    # Banco SQLite (gerado)
├── public/
│   └── uploads/                  # Imagens enviadas via editor
├── middleware.ts                  # Protecao de rotas
├── .env                          # Variáveis de ambiente
└── README.md
```

---

## Paleta de Cores (TabNews Dark)

| Token     | Hex       | Uso                         |
|-----------|-----------|-----------------------------|
| canvas    | #0d1117   | Background principal        |
| card      | #161b22   | Cards, header, codigo       |
| muted     | #30363d   | Bordas e divisores          |
| primary   | #f0f6fc   | Texto principal             |
| secondary | #8b949e   | Metadados, placeholders     |
| accent    | #2da44e   | Botoes, links, tags ativas  |

---

## Comandos Uteis

```bash
# Visualizar banco de dados via interface web
npx prisma studio

# Recriar banco do zero (APAGA TODOS OS DADOS)
npx prisma db push --force-reset
npx prisma db seed

# Build de producao
npm run build
npm start
```

---

## Stack Tecnologica

| Camada        | Tecnologia              |
|---------------|-------------------------|
| Framework     | Next.js 14 (App Router) |
| Linguagem     | TypeScript              |
| Banco         | SQLite (via Prisma ORM) |
| Autenticacao  | NextAuth.js (JWT)       |
| Editor        | Editor.js 2.x           |
| Estilos       | Tailwind CSS            |
| Senhas        | bcryptjs                |
