'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function DeleteButton({ procedureId }: { procedureId: string }) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    setLoading(true)
    try {
      const res = await fetch(`/api/procedures/${procedureId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Erro ao deletar')
      router.push('/')
      router.refresh()
    } catch (err) {
      console.error(err)
      setLoading(false)
      setConfirming(false)
    }
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-secondary">Tem certeza?</span>
        <button
          id="btn-confirm-delete"
          onClick={handleDelete}
          disabled={loading}
          className="btn-danger text-xs py-1.5 px-3"
        >
          {loading ? 'Deletando...' : 'Sim, deletar'}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="btn-secondary text-xs py-1.5 px-3"
        >
          Cancelar
        </button>
      </div>
    )
  }

  return (
    <button
      id="btn-delete-procedure"
      onClick={() => setConfirming(true)}
      className="btn-danger text-xs py-1.5 px-3"
    >
      <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <polyline points="3 6 5 6 21 6"/>
        <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
        <path d="M10 11v6M14 11v6"/>
        <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
      </svg>
      Deletar
    </button>
  )
}
