import React, { ReactNode } from 'react'
import { ChevronLeft, ChevronRight, EyeOff, GripVertical } from 'lucide-react'
import { BentoCardConfig, BentoCardId, BentoColSpan, BentoDensity } from '../types/planner'

interface BentoSectionProps {
  config: BentoCardConfig
  editMode: boolean
  isDragging?: boolean
  isDragOver?: boolean
  canMovePrev: boolean
  canMoveNext: boolean
  canHide: boolean
  onDragStart: (id: BentoCardId) => void
  onDragOver: (e: React.DragEvent, id: BentoCardId) => void
  onDrop: (id: BentoCardId) => void
  onDragEnd: () => void
  onMove: (id: BentoCardId, dir: 'prev' | 'next') => void
  onUpdate: (
    id: BentoCardId,
    patch: Partial<Pick<BentoCardConfig, 'colSpan' | 'density' | 'visible'>>,
  ) => void
  children: ReactNode
}

const SPAN_CLASS: Record<BentoColSpan, string> = {
  4: 'lg:col-span-4',
  6: 'lg:col-span-6',
  8: 'lg:col-span-8',
  12: 'lg:col-span-12',
}

const SPAN_OPTIONS: { value: BentoColSpan; label: string }[] = [
  { value: 4, label: '1/3' },
  { value: 6, label: '1/2' },
  { value: 8, label: '2/3' },
  { value: 12, label: 'Tam' },
]

const DENSITY_OPTIONS: { value: BentoDensity; label: string; title: string }[] = [
  { value: 'compact', label: 'K', title: 'Kompakt yükseklik' },
  { value: 'normal', label: 'N', title: 'Normal yükseklik' },
  { value: 'tall', label: 'G', title: 'Geniş yükseklik' },
]

export function BentoSection({
  config,
  editMode,
  isDragging = false,
  isDragOver = false,
  canMovePrev,
  canMoveNext,
  canHide,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onMove,
  onUpdate,
  children,
}: BentoSectionProps) {
  return (
    <div
      draggable={editMode}
      onDragStart={
        editMode
          ? (e) => {
              e.dataTransfer.effectAllowed = 'move'
              e.dataTransfer.setData('text/plain', config.id)
              onDragStart(config.id)
            }
          : undefined
      }
      onDragOver={editMode ? (e) => onDragOver(e, config.id) : undefined}
      onDrop={
        editMode
          ? (e) => {
              e.preventDefault()
              onDrop(config.id)
            }
          : undefined
      }
      onDragEnd={editMode ? onDragEnd : undefined}
      className={`${SPAN_CLASS[config.colSpan]} relative flex flex-col transition-all duration-200 ${
        editMode ? 'rounded-3xl border border-dashed border-black/15 p-1.5 bg-black/[0.015]' : ''
      } ${isDragging ? 'opacity-45 scale-[0.985]' : ''} ${
        isDragOver ? 'ring-2 ring-[#1C1B19]/40 bg-[#ECE9E2]/40' : ''
      }`}
    >
      {editMode && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 rounded-2xl bg-[#F4F2ED] px-2.5 py-1.5 text-[11px] ring-1 ring-black/[0.06]">
          <div className="flex items-center gap-1 cursor-grab active:cursor-grabbing text-[#1C1B19]">
            <GripVertical className="h-3.5 w-3.5 text-[#7A7770]" />
            <span className="font-medium">{config.label}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {/* Sıra okları */}
            <div className="flex items-center rounded-lg bg-[#ECE9E2] p-0.5">
              <button
                type="button"
                disabled={!canMovePrev}
                onClick={() => onMove(config.id, 'prev')}
                title="Önceki konuma taşı"
                className="rounded-md p-0.5 text-[#7A7770] hover:text-[#1C1B19] disabled:opacity-30"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={!canMoveNext}
                onClick={() => onMove(config.id, 'next')}
                title="Sonraki konuma taşı"
                className="rounded-md p-0.5 text-[#7A7770] hover:text-[#1C1B19] disabled:opacity-30"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Genişlik */}
            <div className="flex items-center rounded-lg bg-[#ECE9E2] p-0.5">
              {SPAN_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdate(config.id, { colSpan: opt.value })}
                  title={`Genişlik: ${opt.label}`}
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium transition ${
                    config.colSpan === opt.value
                      ? 'bg-[#1C1B19] text-white'
                      : 'text-[#7A7770] hover:text-[#1C1B19]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Yükseklik / Yoğunluk */}
            <div className="flex items-center rounded-lg bg-[#ECE9E2] p-0.5">
              {DENSITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdate(config.id, { density: opt.value })}
                  title={opt.title}
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium transition ${
                    config.density === opt.value
                      ? 'bg-[#1C1B19] text-white'
                      : 'text-[#7A7770] hover:text-[#1C1B19]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Gizle */}
            <button
              type="button"
              disabled={!canHide}
              onClick={() => onUpdate(config.id, { visible: false })}
              title={canHide ? 'Kartı gizle' : 'En az bir kart görünür olmalı'}
              className="rounded-lg bg-[#ECE9E2] p-1 text-[#7A7770] hover:text-[#1C1B19] disabled:opacity-30"
            >
              <EyeOff className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
      <div className="flex-1 flex flex-col [&>*]:flex-1">{children}</div>
    </div>
  )
}
