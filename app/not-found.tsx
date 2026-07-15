import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen bg-canvas flex items-center justify-center">
      <div className="text-center animate-fade-in">
        <p className="text-8xl font-black text-muted mb-4">404</p>
        <h1 className="text-xl font-semibold text-primary mb-2">Página não encontrada</h1>
        <p className="text-secondary text-sm mb-8">
          O procedimento ou recurso que você está procurando não existe.
        </p>
        <Link href="/" className="btn-primary">
          ← Voltar ao Dashboard
        </Link>
      </div>
    </main>
  )
}
