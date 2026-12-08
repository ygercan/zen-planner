import React, { ReactNode, useEffect, useRef, useState } from 'react'
import { EyeOff, GripVertical } from 'lucide-react'
import { BentoCompactorMode, BentoDensity } from '../types/planner'

export interface ZenWidgetItem<T extends string = string> {
  id: T
  label: string
  x: number
  y: number
  w: number
  h: number
  minW?: number
  minH?: number
}

export interface ZenLayoutUpdate {
  i: string
  x: number
  y: number
  w: number
  h: number
}

interface ZenWidgetGridProps<T extends string = string> {
  items: ZenWidgetItem<T>[]
  editMode: boolean
  compactorMode: BentoCompactorMode
  canHide: boolean
  onSyncLayout: (layout: ReadonlyArray<ZenLayoutUpdate>) => void
  onHideItem: (id: T) => void
  renderItem: (item: ZenWidgetItem<T>, density: BentoDensity, isWide: boolean) => ReactNode
}

const COLS = 12
const ROW_HEIGHT = 36
const GAP = 16
const DEFAULT_MAX_ROWS = 32
const OVERLAP_THRESHOLD = 0.35

export function deriveDensity(h: number): BentoDensity {
  if (h <= 5) return 'compact'
  if (h >= 11) return 'tall'
  return 'normal'
}

interface GridRect {
  x: number
  y: number
  w: number
  h: number
}

interface PxRect {
  left: number
  top: number
  width: number
  height: number
}

function rectsCollide(a: GridRect, b: GridRect): boolean {
  return !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y)
}

function pxOverlapRatio(a: PxRect, b: PxRect): number {
  const ox = Math.max(0, Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left))
  const oy = Math.max(0, Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top))
  if (ox <= 0 || oy <= 0) return 0
  const minArea = Math.min(a.width * a.height, b.width * b.height)
  return minArea > 0 ? (ox * oy) / minArea : 0
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

function compactVertical<T extends string>(items: ZenWidgetItem<T>[]): ZenWidgetItem<T>[] {
  const sorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x)
  const placed: ZenWidgetItem<T>[] = []
  for (const item of sorted) {
    let y = 0
    while (y < item.y) {
      const candidate = { ...item, y }
      if (!placed.some((p) => rectsCollide(candidate, p))) {
        break
      }
      y++
    }
    placed.push({ ...item, y: Math.min(y, item.y) })
  }
  const byId = new Map(placed.map((p) => [p.id, p]))
  return items.map((orig) => byId.get(orig.id) ?? orig)
}

function findNearestSlot(
  item: GridRect,
  occupied: GridRect[],
  maxRows: number,
): { x: number; y: number } | null {
  const maxX = Math.max(0, COLS - item.w)
  const maxY = Math.max(0, maxRows - item.h)
  let best: { x: number; y: number; dist: number } | null = null

  for (let y = 0; y <= maxY; y++) {
    for (let x = 0; x <= maxX; x++) {
      const cand: GridRect = { x, y, w: item.w, h: item.h }
      if (occupied.some((o) => rectsCollide(cand, o))) continue
      // Prefer gentle lateral slide or slight downward shift over large jumps
      const dist = Math.abs(x - item.x) * 1.1 + Math.abs(y - item.y) + (y < item.y ? 0.5 : 0)
      if (!best || dist < best.dist) {
        best = { x, y, dist }
      }
    }
  }
  return best ? { x: best.x, y: best.y } : null
}

function resolveDrag<T extends string>(
  originItems: ZenWidgetItem<T>[],
  dragId: T,
  livePx: PxRect,
  candX: number,
  candY: number,
  colW: number,
  maxRows: number,
  compactorMode: BentoCompactorMode,
): { items: ZenWidgetItem<T>[]; placeholder: GridRect } | null {
  const originA = originItems.find((i) => i.id === dragId)
  if (!originA) return null

  const cellToPx = (r: GridRect): PxRect => ({
    left: r.x * (colW + GAP),
    top: r.y * (ROW_HEIGHT + GAP),
    width: r.w * colW + (r.w - 1) * GAP,
    height: r.h * ROW_HEIGHT + (r.h - 1) * GAP,
  })

  const others = originItems.filter((i) => i.id !== dragId)
  const candRect: GridRect = {
    x: clamp(candX, 0, COLS - originA.w),
    y: clamp(candY, 0, maxRows - originA.h),
    w: originA.w,
    h: originA.h,
  }

  // Find max pixel overlap with any original card
  let primaryHit: ZenWidgetItem<T> | null = null
  let maxRatio = 0
  for (const b of others) {
    const ratio = pxOverlapRatio(livePx, cellToPx(b))
    if (ratio > maxRatio) {
      maxRatio = ratio
      primaryHit = b
    }
  }

  const gridHits = others.filter((b) => rectsCollide(candRect, b))

  // Empty spot with zero grid collision: snap cleanly without moving any neighbor
  if (gridHits.length === 0) {
    let next = originItems.map((it) => (it.id === dragId ? { ...it, x: candRect.x, y: candRect.y } : it))
    if (compactorMode === 'vertical') next = compactVertical(next)
    const active = next.find((i) => i.id === dragId) ?? candRect
    return { items: next, placeholder: { x: active.x, y: active.y, w: active.w, h: active.h } }
  }

  // Brushing an edge below threshold: keep neighbor cards completely calm until threshold crossed
  if (maxRatio < OVERLAP_THRESHOLD) {
    return null
  }

  // Try clean 1-for-1 Smart Swap with primaryHit -> place B at originA
  if (primaryHit) {
    const swapB: GridRect = {
      x: clamp(originA.x, 0, COLS - primaryHit.w),
      y: clamp(originA.y, 0, maxRows - primaryHit.h),
      w: primaryHit.w,
      h: primaryHit.h,
    }
    const remainingOthers = others.filter((o) => o.id !== primaryHit!.id)
    const bFits =
      !rectsCollide(swapB, candRect) && !remainingOthers.some((o) => rectsCollide(swapB, o))

    if (bFits) {
      // Also relocate any secondary cards still touching candRect gently
      const anchored: ZenWidgetItem<T>[] = [
        { ...originA, x: candRect.x, y: candRect.y },
        { ...primaryHit, x: swapB.x, y: swapB.y },
      ]
      let secondaryOk = true
      const nonSecondary = remainingOthers.filter((o) => !rectsCollide(candRect, o))
      const secondaryHits = remainingOthers.filter((o) => rectsCollide(candRect, o))
      anchored.push(...nonSecondary)
      for (const sec of secondaryHits) {
        const slot = findNearestSlot(sec, anchored, maxRows)
        if (!slot) {
          secondaryOk = false
          break
        }
        anchored.push({ ...sec, x: slot.x, y: slot.y })
      }
      if (secondaryOk) {
        const byId = new Map(anchored.map((a) => [a.id, a]))
        let next = originItems.map((orig) => byId.get(orig.id) ?? orig)
        if (compactorMode === 'vertical') next = compactVertical(next)
        const active = next.find((i) => i.id === dragId) ?? candRect
        return { items: next, placeholder: { x: active.x, y: active.y, w: active.w, h: active.h } }
      }
    }
  }

  // Fallback: place A at candRect, anchor non-colliding cards, glide colliding cards to nearest open slots
  const placed: ZenWidgetItem<T>[] = [{ ...originA, x: candRect.x, y: candRect.y }]
  const nonColliding = others.filter((o) => !rectsCollide(candRect, o))
  const colliding = others.filter((o) => rectsCollide(candRect, o))
  placed.push(...nonColliding)

  for (const col of colliding) {
    const slot = findNearestSlot(col, placed, maxRows)
    if (!slot) return null // Boundary guard: reject moves that overflow canvas
    placed.push({ ...col, x: slot.x, y: slot.y })
  }

  const byId = new Map(placed.map((p) => [p.id, p]))
  let next = originItems.map((orig) => byId.get(orig.id) ?? orig)
  if (compactorMode === 'vertical') next = compactVertical(next)
  const active = next.find((i) => i.id === dragId) ?? candRect
  return { items: next, placeholder: { x: active.x, y: active.y, w: active.w, h: active.h } }
}

function resolveResize<T extends string>(
  originItems: ZenWidgetItem<T>[],
  resizeId: T,
  candW: number,
  candH: number,
  maxRows: number,
  compactorMode: BentoCompactorMode,
): { items: ZenWidgetItem<T>[]; placeholder: GridRect } | null {
  const originA = originItems.find((i) => i.id === resizeId)
  if (!originA) return null

  const minW = originA.minW ?? 3
  const minH = originA.minH ?? 4
  const nextW = clamp(candW, minW, COLS - originA.x)
  const nextH = clamp(candH, minH, maxRows - originA.y)
  const nextA: ZenWidgetItem<T> = { ...originA, w: nextW, h: nextH }

  const others = originItems.filter((i) => i.id !== resizeId)
  const placed: ZenWidgetItem<T>[] = [nextA]
  const nonColliding = others.filter((o) => !rectsCollide(nextA, o))
  const colliding = others.filter((o) => rectsCollide(nextA, o))
  placed.push(...nonColliding)

  for (const col of colliding) {
    const slot = findNearestSlot(col, placed, maxRows)
    if (!slot) return null
    placed.push({ ...col, x: slot.x, y: slot.y })
  }

  const byId = new Map(placed.map((p) => [p.id, p]))
  let next = originItems.map((orig) => byId.get(orig.id) ?? orig)
  if (compactorMode === 'vertical') next = compactVertical(next)
  const active = next.find((i) => i.id === resizeId) ?? nextA
  return { items: next, placeholder: { x: active.x, y: active.y, w: active.w, h: active.h } }
}

export function ZenWidgetGrid<T extends string = string>({
  items,
  editMode,
  compactorMode,
  canHide,
  onSyncLayout,
  onHideItem,
  renderItem,
}: ZenWidgetGridProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  const [dragState, setDragState] = useState<{
    id: T
    startX: number
    startY: number
    dx: number
    dy: number
    originItems: ZenWidgetItem<T>[]
    previewItems: ZenWidgetItem<T>[]
    placeholder: GridRect
  } | null>(null)

  const [resizeState, setResizeState] = useState<{
    id: T
    edge: 'e' | 's' | 'se'
    startX: number
    startY: number
    originItems: ZenWidgetItem<T>[]
    previewItems: ZenWidgetItem<T>[]
    placeholder: GridRect
  } | null>(null)

  const dragRef = useRef(dragState)
  dragRef.current = dragState
  const resizeRef = useRef(resizeState)
  resizeRef.current = resizeState

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const measure = () => setWidth(el.clientWidth)
    measure()
    const obs = new ResizeObserver(measure)
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const isDesktop = width >= 768
  const innerWidth = editMode && isDesktop ? Math.max(100, width - 16) : Math.max(100, width)
  const colW = (innerWidth - GAP * (COLS - 1)) / COLS

  const activeItems = dragState?.previewItems ?? resizeState?.previewItems ?? items
  const contentRows = activeItems.reduce((m, it) => Math.max(m, it.y + it.h), 0)
  const maxRows = Math.max(DEFAULT_MAX_ROWS, contentRows)
  const displayRows = editMode ? maxRows : Math.max(1, contentRows)
  const canvasHeight = displayRows * ROW_HEIGHT + Math.max(0, displayRows - 1) * GAP

  // Global pointer listeners for Drag
  useEffect(() => {
    if (!dragState) return
    document.body.style.cursor = 'grabbing'
    document.body.style.userSelect = 'none'

    const handleMove = (e: PointerEvent) => {
      const cur = dragRef.current
      if (!cur) return
      const dx = e.clientX - cur.startX
      const dy = e.clientY - cur.startY
      const orig = cur.originItems.find((i) => i.id === cur.id)
      if (!orig) return

      const liveLeft = orig.x * (colW + GAP) + dx
      const liveTop = orig.y * (ROW_HEIGHT + GAP) + dy
      const liveW = orig.w * colW + (orig.w - 1) * GAP
      const liveH = orig.h * ROW_HEIGHT + (orig.h - 1) * GAP
      const candX = Math.round(liveLeft / (colW + GAP))
      const candY = Math.round(liveTop / (ROW_HEIGHT + GAP))

      const solved = resolveDrag(
        cur.originItems,
        cur.id,
        { left: liveLeft, top: liveTop, width: liveW, height: liveH },
        candX,
        candY,
        colW,
        maxRows,
        compactorMode,
      )

      setDragState((prev) =>
        prev
          ? {
              ...prev,
              dx,
              dy,
              previewItems: solved ? solved.items : prev.previewItems,
              placeholder: solved ? solved.placeholder : prev.placeholder,
            }
          : null,
      )
    }

    const handleUp = () => {
      const cur = dragRef.current
      setDragState(null)
      if (!cur) return
      const committed = cur.previewItems
      onSyncLayout(committed.map((it) => ({ i: it.id, x: it.x, y: it.y, w: it.w, h: it.h })))
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
    return () => {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
    }
  }, [Boolean(dragState), colW, compactorMode, maxRows, onSyncLayout])

  // Global pointer listeners for Resize
  useEffect(() => {
    if (!resizeState) return
    document.body.style.cursor =
      resizeState.edge === 'e' ? 'ew-resize' : resizeState.edge === 's' ? 'ns-resize' : 'se-resize'
    document.body.style.userSelect = 'none'

    const handleMove = (e: PointerEvent) => {
      const cur = resizeRef.current
      if (!cur) return
      const orig = cur.originItems.find((i) => i.id === cur.id)
      if (!orig) return

      const dx = cur.edge === 's' ? 0 : e.clientX - cur.startX
      const dy = cur.edge === 'e' ? 0 : e.clientY - cur.startY
      const origPxW = orig.w * colW + (orig.w - 1) * GAP
      const origPxH = orig.h * ROW_HEIGHT + (orig.h - 1) * GAP

      const candW = Math.round((origPxW + dx + GAP) / (colW + GAP))
      const candH = Math.round((origPxH + dy + GAP) / (ROW_HEIGHT + GAP))

      const solved = resolveResize(cur.originItems, cur.id, candW, candH, maxRows, compactorMode)
      if (solved) {
        setResizeState((prev) =>
          prev ? { ...prev, previewItems: solved.items, placeholder: solved.placeholder } : null,
        )
      }
    }

    const handleUp = () => {
      const cur = resizeRef.current
      setResizeState(null)
      if (!cur) return
      onSyncLayout(cur.previewItems.map((it) => ({ i: it.id, x: it.x, y: it.y, w: it.w, h: it.h })))
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
    return () => {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
    }
  }, [Boolean(resizeState), colW, compactorMode, maxRows, onSyncLayout])

  const startDrag = (item: ZenWidgetItem<T>, e: React.PointerEvent) => {
    if (!editMode || e.button !== 0) return
    if ((e.target as HTMLElement).closest('button')) return
    e.preventDefault()
    setDragState({
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      dy: 0,
      originItems: items.map((i) => ({ ...i })),
      previewItems: items.map((i) => ({ ...i })),
      placeholder: { x: item.x, y: item.y, w: item.w, h: item.h },
    })
  }

  const startResize = (item: ZenWidgetItem<T>, edge: 'e' | 's' | 'se', e: React.PointerEvent) => {
    if (!editMode || e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    setResizeState({
      id: item.id,
      edge,
      startX: e.clientX,
      startY: e.clientY,
      originItems: items.map((i) => ({ ...i })),
      previewItems: items.map((i) => ({ ...i })),
      placeholder: { x: item.x, y: item.y, w: item.w, h: item.h },
    })
  }

  const activePlaceholder = dragState?.placeholder ?? resizeState?.placeholder ?? null
  const mobileSorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x)

  return (
    <div
      ref={containerRef}
      className={
        editMode && isDesktop
          ? 'zen-edit-canvas border border-dashed border-black/15 p-2 transition-colors'
          : ''
      }
    >
      {width > 0 && isDesktop ? (
        <div className="relative w-full" style={{ height: `${canvasHeight}px` }}>
          {activePlaceholder && (
            <div
              className="zen-widget-placeholder pointer-events-none absolute"
              style={{
                width: `${activePlaceholder.w * colW + (activePlaceholder.w - 1) * GAP}px`,
                height: `${activePlaceholder.h * ROW_HEIGHT + (activePlaceholder.h - 1) * GAP}px`,
                transform: `translate3d(${activePlaceholder.x * (colW + GAP)}px, ${
                  activePlaceholder.y * (ROW_HEIGHT + GAP)
                }px, 0)`,
              }}
            />
          )}

          {activeItems.map((item) => {
            const isDragging = dragState?.id === item.id
            const isResizing = resizeState?.id === item.id
            const origDragItem = isDragging
              ? dragState!.originItems.find((o) => o.id === item.id) ?? item
              : item

            const pxLeft = origDragItem.x * (colW + GAP) + (isDragging ? dragState!.dx : 0)
            const pxTop = origDragItem.y * (ROW_HEIGHT + GAP) + (isDragging ? dragState!.dy : 0)
            const pxWidth = item.w * colW + (item.w - 1) * GAP
            const pxHeight = item.h * ROW_HEIGHT + (item.h - 1) * GAP

            const density = deriveDensity(item.h)
            const isWide = item.w >= 8

            return (
              <div
                key={item.id}
                data-bento-id={item.id}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: `${pxWidth}px`,
                  height: `${pxHeight}px`,
                  transform: `translate3d(${pxLeft}px, ${pxTop}px, 0)${isDragging ? ' scale(1.015)' : ''}`,
                  zIndex: isDragging || isResizing ? 30 : 1,
                  transition: isDragging
                    ? 'box-shadow 150ms ease'
                    : isResizing
                      ? 'none'
                      : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), width 200ms ease, height 200ms ease',
                }}
                className={`group/widget flex flex-col ${
                  editMode ? 'rounded-[26px] border border-dashed border-black/15 p-1.5' : ''
                } ${isDragging ? 'opacity-95 shadow-2xl' : ''}`}
              >
                {editMode && (
                  <div
                    onPointerDown={(e) => startDrag(origDragItem, e)}
                    title="Tut ve sürükle"
                    className="zen-drag-handle mb-1.5 flex flex-shrink-0 cursor-grab items-center justify-between gap-2 rounded-2xl bg-[#F4F2ED]/95 px-3 py-1.5 text-[11px] ring-1 ring-black/[0.06] select-none touch-none active:cursor-grabbing"
                  >
                    <div className="flex items-center gap-1.5 text-[#1C1B19]">
                      <GripVertical className="h-3.5 w-3.5 text-[#7A7770]" />
                      <span className="font-semibold">{item.label}</span>
                      <span className="rounded-md bg-[#ECE9E2] px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-[#7A7770]">
                        {item.w}×{item.h}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={!canHide}
                      onClick={() => onHideItem(item.id)}
                      title={canHide ? 'Kartı gizle' : 'En az bir kart görünür olmalı'}
                      className="rounded-lg bg-[#ECE9E2] p-1 text-[#7A7770] transition hover:text-[#1C1B19] disabled:opacity-30"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="min-h-0 flex-1 overflow-hidden">{renderItem(item, density, isWide)}</div>

                {editMode && (
                  <>
                    <div
                      onPointerDown={(e) => startResize(item, 'e', e)}
                      className="zen-resize-e"
                      title="Genişliği ayarla"
                    />
                    <div
                      onPointerDown={(e) => startResize(item, 's', e)}
                      className="zen-resize-s"
                      title="Yüksekliği ayarla"
                    />
                    <div
                      onPointerDown={(e) => startResize(item, 'se', e)}
                      className="zen-resize-se"
                      title="Boyutlandır"
                    />
                  </>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {mobileSorted.map((item) => {
            const density = deriveDensity(item.h)
            return (
              <div key={item.id} data-bento-id={item.id}>
                {renderItem(item, density, false)}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
