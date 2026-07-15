'use client'

import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useState, useCallback, Suspense } from 'react'

interface HeaderProps {
  onSearch?: (q: string) => void
  showSearch?: boolean
}

function HeaderContent({ onSearch, showSearch = true }: HeaderProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('search') || '')

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      if (onSearch) {
        onSearch(query)
      } else {
        const params = new URLSearchParams()
        if (query) params.set('search', query)
        router.push(`/?${params.toString()}`)
      }
    },
    [query, onSearch, router]
  )

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-muted h-14">
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <img src="/logomarca.png" alt="Logomarca" className="h-8 w-auto object-contain transition-opacity group-hover:opacity-80" />
          <span className="text-base font-bold text-primary tracking-tight whitespace-nowrap hidden sm:block">
            Base de conhecimento
          </span>
        </Link>

        {/* Search bar */}
        {showSearch && (
          <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
                width="14" height="14" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                type="search"
                id="search-input"
                placeholder="Buscar procedimentos..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  if (!e.target.value && onSearch) onSearch('')
                }}
                className="pl-9 pr-4 py-1.5 text-sm w-full rounded-md"
                style={{ borderRadius: '6px' }}
              />
            </div>
          </form>
        )}

        <div className="flex items-center gap-2 ml-auto shrink-0">
          {/* Novo procedimento */}
          <Link href="/procedures/new" id="btn-novo-procedimento" className="btn-primary text-sm py-1.5 px-3">
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Novo
          </Link>

          {/* User / Logout */}
          <div className="flex items-center gap-2">
            <span className="text-secondary text-sm hidden md:block truncate max-w-[140px]">
              {session?.user?.name}
            </span>
            <button
              id="btn-logout"
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="btn-secondary text-xs py-1.5 px-3"
              title="Sair"
            >
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sair
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export function Header(props: HeaderProps) {
  return (
    <Suspense fallback={<header className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-muted h-14" />}>
      <HeaderContent {...props} />
    </Suspense>
  )
}
