'use client'

import { useEffect, useRef, useCallback } from 'react'

interface EditorProps {
  data?: any
  onChange?: (data: any) => void
  readOnly?: boolean
  placeholder?: string
}

export default function EditorJS({
  data,
  onChange,
  readOnly = false,
  placeholder = 'Comece a escrever o procedimento aqui...\n\nUse "/" para ver os tipos de bloco disponíveis.',
}: EditorProps) {
  const editorRef = useRef<any>(null)
  const holderRef = useRef<HTMLDivElement>(null)
  const isInitialized = useRef(false)

  const initEditor = useCallback(async () => {
    if (isInitialized.current || !holderRef.current) return
    isInitialized.current = true

    // Dynamic imports to avoid SSR issues
    const [
      { default: EditorJSCore },
      { default: Header },
      { default: List },
      { default: CodeTool },
      { default: InlineCode },
      { default: ImageTool },
    ] = await Promise.all([
      import('@editorjs/editorjs'),
      import('@editorjs/header'),
      import('@editorjs/list'),
      import('@editorjs/code'),
      import('@editorjs/inline-code'),
      import('@editorjs/image'),
    ])

    const editor = new EditorJSCore({
      holder: holderRef.current,
      readOnly,
      placeholder,
      data: data || { blocks: [] },
      tools: {
        header: {
          // @ts-ignore
          class: Header,
          config: {
            placeholder: 'Título da seção',
            levels: [1, 2, 3],
            defaultLevel: 2,
          },
        },
        list: {
          // @ts-ignore
          class: List,
          inlineToolbar: true,
          config: {
            defaultStyle: 'unordered',
          },
        },
        code: {
          // @ts-ignore
          class: CodeTool,
          config: {
            placeholder: '# Cole aqui o script ou log...',
          },
        },
        inlineCode: {
          // @ts-ignore
          class: InlineCode,
          shortcut: 'CMD+SHIFT+M',
        },
        image: {
          // @ts-ignore
          class: ImageTool,
          config: {
            uploader: {
              uploadByFile: async (file: File) => {
                const formData = new FormData()
                formData.append('image', file)
                const res = await fetch('/api/upload', {
                  method: 'POST',
                  body: formData,
                })
                return res.json()
              },
            },
          },
        },
      },
      onChange: async () => {
        if (onChange) {
          const saved = await editor.save()
          onChange(saved)
        }
      },
    })

    await editor.isReady
    editorRef.current = editor
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    initEditor()

    return () => {
      if (editorRef.current?.destroy) {
        editorRef.current.destroy()
        editorRef.current = null
        isInitialized.current = false
      }
    }
  }, [initEditor])

  return (
    <div
      ref={holderRef}
      id="editorjs-holder"
      className="min-h-[400px] text-primary"
    />
  )
}
