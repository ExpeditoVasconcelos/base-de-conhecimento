'use client'

import { useState, useEffect, useCallback } from 'react'
import { Header } from '@/components/Header'
import { FilterPills } from '@/components/FilterPills'
import { ProcedureCard } from '@/components/ProcedureCard'
import { Pagination } from '@/components/Pagination'

interface Procedure {
  id: string
  title: string
  area: string
  technology: string
  updatedAt: string
  createdAt: string
  author: { name: string }
}

interface PaginationData {
  total: number
  page: number
  limit: number
  totalPages: number
}

export default function HomePage() {
  const [procedures, setProcedures] = useState<Procedure[]>([])
  const [pagination, setPagination] = useState<PaginationData>({
    total: 0, page: 1, limit: 20, totalPages: 0,
  })
  const [search, setSearch] = useState('')
  const [technology, setTechnology] = useState('Todos')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const fetchProcedures = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (technology && technology !== 'Todos') params.set('technology', technology)
      params.set('page', String(page))

      const res = await fetch(`/api/procedures?${params}`)
      if (!res.ok) throw new Error('Fetch failed')
      const data = await res.json()
      setProcedures(data.procedures)
      setPagination(data.pagination)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, technology, page])

  useEffect(() => {
    fetchProcedures()
  }, [fetchProcedures])

  function handleSearch(q: string) {
    setSearch(q)
    setPage(1)
  }

  function handleTechnologyChange(t: string) {
    setTechnology(t)
    setPage(1)
  }

  const startIndex = (pagination.page - 1) * pagination.limit

  return (
    <>
      <Header onSearch={handleSearch} />

      <main className="pt-14 max-w-5xl mx-auto px-4">
        {/* Filters bar */}
        <div className="flex items-center justify-between py-3 border-b border-muted gap-4">
          <FilterPills active={technology} onChange={handleTechnologyChange} />
          <span className="text-secondary text-xs shrink-0">
            {loading ? '...' : `${pagination.total} procedimentos`}
          </span>
        </div>

        {/* List */}
        <div className="mt-1">
          {loading ? (
            <div className="flex flex-col gap-0">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-start gap-4 px-4 py-4 border-b border-muted animate-pulse">
                  <div className="w-6 h-4 bg-muted rounded shrink-0" />
                  <div className="flex-1">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                    <div className="h-3 bg-[#21262d] rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : procedures.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <svg className="text-muted mb-4" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
              <p className="text-secondary text-sm">
                {search || technology !== 'Todos'
                  ? 'Nenhum procedimento encontrado para este filtro.'
                  : 'Nenhum procedimento cadastrado ainda.'}
              </p>
              {(search || technology !== 'Todos') && (
                <button
                  onClick={() => { setSearch(''); setTechnology('Todos'); setPage(1) }}
                  className="mt-3 text-accent text-sm hover:underline"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="animate-fade-in">
              {procedures.map((proc, i) => (
                <ProcedureCard
                  key={proc.id}
                  procedure={proc}
                  index={startIndex + i + 1}
                />
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </main>
    </>
  )
}
