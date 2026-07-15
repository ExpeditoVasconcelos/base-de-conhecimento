'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/Header'
import dynamic from 'next/dynamic'

const EditorJS = dynamic(() => import('@/components/EditorJS'), { ssr: false })

const AREAS = ['Suporte técnico', 'Infraestrutura', 'Noc', 'Comercial', 'Financeiro', 'Rh', 'Almoxarifado']
const TECHNOLOGIES = [
  'huawei', 'ZTE', 'Tp-link', 'Intelbras', 'Opa suíte', 'IXC', 'Skils'
]

interface Props {
  params: { id: string }
}

export default function EditProcedurePage({ params }: Props) {
  const router = useRouter()
  const editorDataRef = useRef<any>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [title, setTitle] = useState('')
  const [area, setArea] = useState('')
  const [technology, setTechnology] = useState('')
  const [initialContent, setInitialContent] = useState<any>(null)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/procedures/${params.id}`)
        if (!res.ok) throw new Error('Not found')
        const data = await res.json()
        setTitle(data.title)
        setArea(data.area)
        setTechnology(data.technology)
        try {
          setInitialContent(
            typeof data.content === 'string' ? JSON.parse(data.content) : data.content
          )
        } catch {
          setInitialContent({ blocks: [] })
        }
      } catch {
        router.push('/')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [params.id, router])

  async function handleSave() {
    setError('')
    if (!title.trim()) { setError('O título é obrigatório.'); return }
    if (!area) { setError('Selecione uma área.'); return }
    if (!technology.trim()) { setError('Informe a tecnologia.'); return }

    setSaving(true)
    try {
      const res = await fetch(`/api/procedures/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          area,
          technology: technology.trim(),
          content: editorDataRef.current
            ? JSON.stringify(editorDataRef.current)
            : JSON.stringify(initialContent),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Erro ao salvar.')
      }

      router.push(`/procedures/${params.id}`)
    } catch (err: any) {
      setError(err.message)
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <>
        <Header showSearch={false} />
        <main className="pt-14 flex items-center justify-center min-h-screen">
          <div className="flex flex-col items-center gap-3">
            <svg className="animate-spin text-accent" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12a9 9 0 11-6.219-8.56"/>
            </svg>
            <span className="text-secondary text-sm">Carregando...</span>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <Header showSearch={false} />

      <main className="pt-14 min-h-screen">
        {/* Top bar */}
        <div className="border-b border-muted bg-card/50">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
            <button onClick={() => router.back()} className="btn-secondary text-xs py-1.5 px-3">
              ← Cancelar
            </button>
            <div className="flex items-center gap-2">
              {error && <span className="text-red-400 text-xs">{error}</span>}
              <button
                id="btn-update-procedure"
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
                    Salvar alterações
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
            id="edit-title"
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
                id="edit-area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="text-sm py-1.5"
              >
                <option value="">Selecionar área...</option>
                {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="block text-xs text-secondary mb-1">Tecnologia *</label>
              <select
                id="edit-technology"
                value={technology}
                onChange={(e) => setTechnology(e.target.value)}
                className="text-sm py-1.5"
              >
                <option value="">Selecionar tecnologia...</option>
                {TECHNOLOGIES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* Editor.js pre-populated */}
          {initialContent && (
            <div className="min-h-[500px]">
              <EditorJS
                data={initialContent}
                onChange={(data) => { editorDataRef.current = data }}
              />
            </div>
          )}
        </div>
      </main>
    </>
  )
}
