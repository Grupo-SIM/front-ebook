'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Checkbox } from '@/components/ui/Checkbox'
import { getBookBumps, sendBumpEvent, type OrderBump } from '@/api/books/bumps'
import { newId, track } from '@/lib/tracking/client'
import type { WebEventName } from '@/lib/tracking/payload'

interface OrderBumpsProps {
  bookId: number
  basePrice: number
  onChange: (selectedBookIds: number[], total: number) => void
}

const brl = (v: number) => `R$ ${v.toFixed(2)}`

// Bump: preço de venda (price) é o cobrado; originalPrice só aparece riscado como referência.
export default function OrderBumps({ bookId, basePrice, onChange }: OrderBumpsProps) {
  const [bumps, setBumps] = useState<OrderBump[]>([])
  const [selected, setSelected] = useState<Set<number>>(new Set())
  // um attemptKey por abertura do bloco
  const attemptKey = useRef<string>(newId())
  const viewed = useRef<Set<number>>(new Set())
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    let alive = true
    attemptKey.current = newId()
    viewed.current = new Set()
    setSelected(new Set())
    getBookBumps(bookId).then((list) => alive && setBumps(list))
    return () => {
      alive = false
    }
  }, [bookId])

  const total = useMemo(
    () => basePrice + bumps.filter((b) => selected.has(b.bookId)).reduce((s, b) => s + b.price, 0),
    [basePrice, bumps, selected],
  )

  useEffect(() => {
    onChangeRef.current(Array.from(selected), total)
  }, [selected, total])

  const emit = (kind: 'VIEWED' | 'SELECTED' | 'REMOVED', bumpBookId: number) => {
    const key = attemptKey.current
    sendBumpEvent(bookId, { attemptKey: key, bumpBookId, kind })
    const name: WebEventName = kind === 'VIEWED' ? 'OrderBumpViewed' : kind === 'SELECTED' ? 'OrderBumpSelected' : 'OrderBumpRemoved'
    track(name, {
      bookId: bumpBookId,
      // VIEWED: eventId estável por tentativa+bump; SELECTED/REMOVED: um por mudança real
      ...(kind === 'VIEWED' ? { dedupeKey: `${key}:${bumpBookId}`, memoryOnly: true } : {}),
    })
  }

  const toggle = (bumpBookId: number, checked: boolean) => {
    if (checked === selected.has(bumpBookId)) return
    setSelected((prev) => {
      const next = new Set(prev)
      if (checked) next.add(bumpBookId)
      else next.delete(bumpBookId)
      return next
    })
    emit(checked ? 'SELECTED' : 'REMOVED', bumpBookId)
  }

  const onVisible = (bumpBookId: number) => {
    if (viewed.current.has(bumpBookId)) return
    viewed.current.add(bumpBookId)
    emit('VIEWED', bumpBookId)
  }

  if (bumps.length === 0) return null

  return (
    <div className="space-y-2" aria-label="Aproveite e leve também">
      <p className="text-sm font-semibold">Aproveite e leve também</p>
      {bumps.map((b) => (
        <BumpCard key={b.bookId} bump={b} checked={selected.has(b.bookId)} onToggle={toggle} onVisible={onVisible} />
      ))}
      <div className="flex items-center justify-between border-t border-border pt-2 text-sm" aria-live="polite">
        <span className="text-muted-foreground">Total</span>
        <span className="text-lg font-bold">{brl(total)}</span>
      </div>
    </div>
  )
}

function BumpCard({
  bump, checked, onToggle, onVisible,
}: {
  bump: OrderBump
  checked: boolean
  onToggle: (id: number, checked: boolean) => void
  onVisible: (id: number) => void
}) {
  const ref = useRef<HTMLLabelElement>(null)
  const id = `bump-${bump.bookId}`

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      onVisible(bump.bookId)
      return
    }
    const timer: { t?: ReturnType<typeof setTimeout> } = {}
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.5)
        if (visible && !timer.t) {
          // só conta como visualização se ficar à vista por um instante
          timer.t = setTimeout(() => {
            onVisible(bump.bookId)
            io.disconnect()
          }, 500)
        } else if (!visible && timer.t) {
          clearTimeout(timer.t)
          timer.t = undefined
        }
      },
      { threshold: [0.5] },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      if (timer.t) clearTimeout(timer.t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bump.bookId])

  const hasRef = typeof bump.originalPrice === 'number' && bump.originalPrice > bump.price
  return (
    <label
      ref={ref}
      htmlFor={id}
      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${checked ? 'border-primary bg-primary/5' : 'border-border'}`}
    >
      <Checkbox id={id} checked={checked} onCheckedChange={(v) => onToggle(bump.bookId, v === true)} className="mt-1" />
      {bump.cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={bump.cover} alt="" className="h-14 w-10 rounded object-cover" />
      )}
      <span className="min-w-0 flex-1 text-sm">
        <span className="block font-medium leading-tight">{bump.title}</span>
        <span className="mt-1 flex items-center gap-2">
          <span className="font-bold">{brl(bump.price)}</span>
          {hasRef && <span className="text-xs text-muted-foreground line-through">{brl(bump.originalPrice as number)}</span>}
        </span>
      </span>
    </label>
  )
}
