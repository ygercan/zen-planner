import { useState } from 'react'
import { CheckSquare, FileText, Heading2, List, Plus, Trash2 } from 'lucide-react'
import { usePlanner } from '../store/PlannerContext'

export function NotesView() {
  const { state, createNote, updateNote, deleteNote } = usePlanner()
  const [activeId, setActiveId] = useState<string>(state.notes[0]?.id ?? '')

  const activeNote = state.notes.find((n) => n.id === activeId) ?? state.notes[0]

  const handleCreate = () => {
    const id = createNote()
    setActiveId(id)
  }

  const appendSnippet = (snippet: string) => {
    if (!activeNote) return
    const next = activeNote.content ? `${activeNote.content}\n${snippet}` : snippet
    updateNote(activeNote.id, { content: next })
  }

  const wordCount = activeNote
    ? activeNote.content
        .trim()
        .split(/\s+/)
        .filter(Boolean).length
    : 0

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

      {/* Sağ: Sade Kağıt Defter Editörü */}
      <section className="zen-card flex min-h-[540px] flex-col p-6 sm:p-8 lg:col-span-3">
        {activeNote ? (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => appendSnippet('## Bölüm Başlığı')}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#F4F2ED] px-2.5 py-1.5 text-xs font-medium text-[#1C1B19] hover:bg-[#ECE9E2]"
                >
                  <Heading2 className="h-3.5 w-3.5" />
                  Başlık
                </button>
                <button
                  type="button"
                  onClick={() => appendSnippet('- ')}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#F4F2ED] px-2.5 py-1.5 text-xs font-medium text-[#1C1B19] hover:bg-[#ECE9E2]"
                >
                  <List className="h-3.5 w-3.5" />
                  Madde
                </button>
                <button
                  type="button"
                  onClick={() => appendSnippet('[ ] ')}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#F4F2ED] px-2.5 py-1.5 text-xs font-medium text-[#1C1B19] hover:bg-[#ECE9E2]"
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                  Kontrol
                </button>
              </div>

              <div className="text-[11px] text-[#7A7770]">
                {wordCount} kelime · Kaydedildi ({activeNote.updatedAt})
              </div>
            </div>

            <input
              type="text"
              value={activeNote.title}
              onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
              placeholder="Not başlığı..."
              className="mb-4 w-full bg-transparent font-display text-3xl font-bold text-[#1C1B19] placeholder:text-[#B5B0A6] focus:outline-none"
            />

            <textarea
              value={activeNote.content}
              onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
              placeholder="Aklındakileri buraya serbestçe yaz..."
              className="w-full flex-1 resize-none bg-transparent text-[15px] leading-relaxed text-[#2C2A27] placeholder:text-[#B5B0A6] focus:outline-none"
            />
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
