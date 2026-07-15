'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Header } from '@/components/Header'
import dynamic from 'next/dynamic'

const EditorJS = dynamic(() => import('@/components/EditorJS'), { ssr: false })

const AREAS = ['Suporte técnico', 'Infraestrutura', 'Noc', 'Comercial', 'Financeiro', 'Rh', 'Almoxarifado']
const TECHNOLOGIES = [
  'huawei', 'ZTE', 'Tp-link', 'Intelbras', 'Opa suíte', 'IXC', 'Skils'
]

export default function NewProcedurePage() {
  const router = useRouter()
  const { data: session } = useSession()
  const editorDataRef = useRef<any>(null)

  const [title, setTitle] = useState('')
  const [area, setArea] = useState('')
  const [technology, setTechnology] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSave() {
    setError('')

    if (!title.trim()) { setError('O título é obrigatório.'); return }
    if (!area) { setError('Selecione uma área.'); return }
    if (!technology.trim()) { setError('Informe a tecnologia.'); return }
    if (!editorDataRef.current?.blocks?.length) {
      setError('O conteúdo não pode estar vazio.'); return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/procedures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          area,
          technology: technology.trim(),
          content: JSON.stringify(editorDataRef.current),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Erro ao salvar.')
      }

      const created = await res.json()
      router.push(`/procedures/${created.id}`)
    } catch (err: any) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <>
      <Header showSearch={false} />

      <main className="pt-14 min-h-screen">
        {/* Top bar */}
        <div className="border-b border-muted bg-card/50">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
            <button
              onClick={() => router.back()}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              ← Voltar
            </button>
            <div className="flex items-center gap-2">
              {error && (
                <span className="text-red-400 text-xs">{error}</span>
              )}
              <button
                id="btn-save-procedure"
                onClick={handleSave}
                disabled={saving}
                className="btn-primary text-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <svg className="animate-spin" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 12a9 9 0 11-6.219-8.56"/>
                    </svg>
                    Salvando...
                  </>
                ) : (
                  <>
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
                      <polyline points="17 21 17 13 7 13 7 21"/>
                      <polyline points="7 3 7 8 15 8"/>
                    </svg>
                    Publicar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Editor area */}
        <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
          {/* Title */}
          <input
            id="procedure-title"
            type="text"
            placeholder="Título do procedimento..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-transparent border-none text-3xl font-bold text-primary placeholder-[#30363d] mb-6 px-0 focus:ring-0 focus:outline-none"
            style={{ border: 'none', boxShadow: 'none', fontSize: '1.875rem', lineHeight: '1.3' }}
          />

          {/* Metadata row */}
          <div className="flex flex-wrap gap-3 mb-8 pb-6 border-b border-muted">
            <div className="flex-1 min-w-[160px]">
              <label className="block text-xs text-secondary mb-1">Área *</label>
              <select
                id="procedure-area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="text-sm py-1.5"
              >
                <option value="">Selecionar área...</option>
                {AREAS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="block text-xs text-secondary mb-1">Tecnologia *</label>
              <select
                id="procedure-technology"
                value={technology}
                onChange={(e) => setTechnology(e.target.value)}
                className="text-sm py-1.5"
              >
                <option value="">Selecionar tecnologia...</option>
                {TECHNOLOGIES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Editor.js */}
          <div className="min-h-[500px]">
            <EditorJS
              onChange={(data) => { editorDataRef.current = data }}
            />
          </div>
        </div>
      </main>
    </>
  )
}
