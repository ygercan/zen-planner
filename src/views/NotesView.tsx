import { useEffect, useState } from 'react'
import Highlight from '@tiptap/extension-highlight'
import Placeholder from '@tiptap/extension-placeholder'
import TaskItem from '@tiptap/extension-task-item'
import TaskList from '@tiptap/extension-task-list'
import TextAlign from '@tiptap/extension-text-align'
import Underline from '@tiptap/extension-underline'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CheckSquare,
  FileText,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  Minus,
  Plus,
  Quote,
  Redo2,
  Strikethrough,
  Trash2,
  Underline as UnderlineIcon,
  Undo2,
} from 'lucide-react'
import { usePlanner } from '../store/PlannerContext'
import { NotePage } from '../types/planner'

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function toHtmlContent(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return '<p></p>'
  if (trimmed.startsWith('<')) return trimmed
  return trimmed
    .split(/\n+/)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('')
}

function stripHtmlText(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function NotesView() {
  const { state, createNote, updateNote, deleteNote } = usePlanner()
  const [activeId, setActiveId] = useState<string>(state.notes[0]?.id ?? '')

  const activeNote = state.notes.find((n) => n.id === activeId) ?? state.notes[0]
  const activeNoteId = activeNote?.id ?? ''

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Highlight.configure({ multicolor: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: 'Aklındakileri buraya serbestçe yaz...' }),
    ],
    content: activeNote ? toHtmlContent(activeNote.content) : '<p></p>',
    onUpdate: ({ editor: ed }) => {
      if (!activeNoteId) return
      updateNote(activeNoteId, { content: ed.getHTML() })
    },
  })

  // Sync editor content only when switching between note pages
  useEffect(() => {
    if (!editor || !activeNote) return
    const targetHtml = toHtmlContent(activeNote.content)
    if (editor.getHTML() !== targetHtml) {
      editor.commands.setContent(targetHtml, { emitUpdate: false })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeNoteId, editor])

  const handleCreate = () => {
    const id = createNote()
    setActiveId(id)
  }

  const cycleFont = () => {
    if (!activeNote) return
    const order: NonNullable<NotePage['fontFamily']>[] = ['sans', 'serif', 'mono']
    const curr = activeNote.fontFamily ?? 'sans'
    const next = order[(order.indexOf(curr) + 1) % order.length]
    updateNote(activeNote.id, { fontFamily: next })
  }

  const fontLabel: Record<NonNullable<NotePage['fontFamily']>, string> = {
    sans: 'Sans',
    serif: 'Serif',
    mono: 'Mono',
  }

  const fontClass: Record<NonNullable<NotePage['fontFamily']>, string> = {
    sans: 'font-sans',
    serif: 'font-serif',
    mono: 'font-mono',
  }

  const plainText = activeNote ? stripHtmlText(activeNote.content) : ''
  const wordCount = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0

  const btnCls = (active: boolean) =>
    `flex h-7 items-center justify-center rounded-lg px-2 text-xs font-medium transition ${
      active
        ? 'bg-[#1C1B19] text-white'
        : 'text-[#66635C] hover:bg-[#ECE9E2] hover:text-[#1C1B19]'
    }`

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
      {/* Sol Kenar: Sayfalar */}
      <aside className="zen-card flex flex-col justify-between p-4 lg:col-span-1">
        <div>
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="font-display text-sm font-semibold text-[#1C1B19]">Sayfalar</h2>
            <button
              type="button"
              onClick={handleCreate}
              className="inline-flex items-center gap-1 rounded-full bg-[#1C1B19] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#33312E]"
            >
              <Plus className="h-3 w-3" />
              Yeni
            </button>
          </div>

          <ul className="space-y-1.5">
            {state.notes.map((note) => {
              const selected = activeNote?.id === note.id
              return (
                <li key={note.id} className="group flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveId(note.id)}
                    className={`flex flex-1 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition ${
                      selected
                        ? 'bg-[#1C1B19] text-white'
                        : 'bg-[#F7F5F0] text-[#1C1B19] hover:bg-[#ECE9E2]'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5 flex-shrink-0 opacity-75" />
                    <span className="truncate">{note.title || 'Başlıksız Not'}</span>
                  </button>
                  {state.notes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        deleteNote(note.id)
                        if (selected) {
                          const remaining = state.notes.find((n) => n.id !== note.id)
                          if (remaining) setActiveId(remaining.id)
                        }
                      }}
                      className="rounded-lg p-1.5 opacity-0 transition group-hover:opacity-100 text-[#9A968E] hover:text-[#D97E6A]"
                      aria-label="Notu sil"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </aside>

      {/* Sağ: Zengin Kağıt Defter Editörü */}
      <section className="zen-card flex min-h-[560px] flex-col p-6 sm:p-8 lg:col-span-3">
        {activeNote && editor ? (
          <>
            {/* Sade Biçimlendirme Araç Çubuğu */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
              <div className="flex flex-wrap items-center gap-1">
                {/* Başlık / Paragraf */}
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                  className={btnCls(editor.isActive('heading', { level: 1 }))}
                  title="Başlık 1"
                >
                  H1
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                  className={btnCls(editor.isActive('heading', { level: 2 }))}
                  title="Başlık 2"
                >
                  H2
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                  className={btnCls(editor.isActive('heading', { level: 3 }))}
                  title="Başlık 3"
                >
                  H3
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().setParagraph().run()}
                  className={btnCls(editor.isActive('paragraph') && !editor.isActive('heading'))}
                  title="Paragraf"
                >
                  P
                </button>

                <span className="mx-1 h-4 w-px bg-black/[0.08]" />

                {/* Yazı Tipi Aa */}
                <button
                  type="button"
                  onClick={cycleFont}
                  className="flex h-7 items-center gap-1 rounded-lg bg-[#F4F2ED] px-2 text-xs font-semibold text-[#1C1B19] hover:bg-[#ECE9E2]"
                  title="Yazı tipi stili"
                >
                  Aa <span className="text-[10px] text-[#7A7770]">{fontLabel[activeNote.fontFamily ?? 'sans']}</span>
                </button>

                <span className="mx-1 h-4 w-px bg-black/[0.08]" />

                {/* Metin Stilleri */}
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleBold().run()}
                  className={btnCls(editor.isActive('bold'))}
                  title="Kalın (Ctrl+B)"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleItalic().run()}
                  className={btnCls(editor.isActive('italic'))}
                  title="İtalik (Ctrl+I)"
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleUnderline().run()}
                  className={btnCls(editor.isActive('underline'))}
                  title="Altı Çizili (Ctrl+U)"
                >
                  <UnderlineIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleStrike().run()}
                  className={btnCls(editor.isActive('strike'))}
                  title="Üstü Çizili"
                >
                  <Strikethrough className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleHighlight().run()}
                  className={btnCls(editor.isActive('highlight'))}
                  title="Vurgula"
                >
                  <Highlighter className="h-3.5 w-3.5" />
                </button>

                <span className="mx-1 h-4 w-px bg-black/[0.08]" />

                {/* Hizalama */}
                <button
                  type="button"
                  onClick={() => editor.chain().focus().setTextAlign('left').run()}
                  className={btnCls(editor.isActive({ textAlign: 'left' }))}
                  title="Sola Hizala"
                >
                  <AlignLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().setTextAlign('center').run()}
                  className={btnCls(editor.isActive({ textAlign: 'center' }))}
                  title="Ortala"
                >
                  <AlignCenter className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().setTextAlign('right').run()}
                  className={btnCls(editor.isActive({ textAlign: 'right' }))}
                  title="Sağa Hizala"
                >
                  <AlignRight className="h-3.5 w-3.5" />
                </button>

                <span className="mx-1 h-4 w-px bg-black/[0.08]" />

                {/* Listeler ve Bloklar */}
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleBulletList().run()}
                  className={btnCls(editor.isActive('bulletList'))}
                  title="Madde Listesi"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleOrderedList().run()}
                  className={btnCls(editor.isActive('orderedList'))}
                  title="Numaralı Liste"
                >
                  <ListOrdered className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleTaskList().run()}
                  className={btnCls(editor.isActive('taskList'))}
                  title="Kontrol Listesi"
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleBlockquote().run()}
                  className={btnCls(editor.isActive('blockquote'))}
                  title="Alıntı"
                >
                  <Quote className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().setHorizontalRule().run()}
                  className={btnCls(false)}
                  title="Yatay Ayırıcı"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>

                <span className="mx-1 h-4 w-px bg-black/[0.08]" />

                <button
                  type="button"
                  onClick={() => editor.chain().focus().undo().run()}
                  disabled={!editor.can().undo()}
                  className={`${btnCls(false)} disabled:opacity-30`}
                  title="Geri Al"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().redo().run()}
                  disabled={!editor.can().redo()}
                  className={`${btnCls(false)} disabled:opacity-30`}
                  title="Yinele"
                >
                  <Redo2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="text-[11px] text-[#7A7770]">
                {wordCount} kelime · {activeNote.updatedAt}
              </div>
            </div>

            <input
              type="text"
              value={activeNote.title}
              onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
              placeholder="Not başlığı..."
              className="mb-4 w-full bg-transparent font-display text-xl font-bold text-[#1C1B19] placeholder:text-[#B5B0A6] focus:outline-none sm:text-3xl"
            />

            <div className={`zen-editor flex-1 ${fontClass[activeNote.fontFamily ?? 'sans']}`}>
              <EditorContent editor={editor} />
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-[#7A7770]">
            Başlamak için yeni bir not sayfası oluştur.
          </div>
        )}
      </section>
    </div>
  )
}
