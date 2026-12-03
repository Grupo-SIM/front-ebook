'use client'
import { useEffect, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/contexts/AuthContext'
import { checkUserPurchase } from '@/api/books/check-purchase'
import { ArrowLeft, Check, ChevronDown, ChevronUp, Layers, Star } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import RichText, { htmlToPlainText } from '@/components/ui/RichText'
import type { BookDetail } from '@/types/book/book-detail.types'

interface ComboDetailProps {
  book: BookDetail
  onBack: () => void
  onPurchase: (bookId: number) => void
  onOpenBook: (bookId: number) => void
  children?: ReactNode
}

const fmt = (v: number) => v.toFixed(2)

const perks = [
  'Todos os ebooks liberados na sua biblioteca',
  'Arquivos enviados para o seu e-mail',
  'Leitura no app ou download em PDF',
]

export default function ComboDetail({ book, onBack, onPurchase, onOpenBook, children }: ComboDetailProps) {
  // Quem já comprou o combo vai direto para ele na biblioteca, em vez de comprar de novo.
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const [hasPurchased, setHasPurchased] = useState(false)
  useEffect(() => {
    if (!isAuthenticated) return setHasPurchased(false)
    let active = true
    checkUserPurchase(book.id)
      .then(status => { if (active) setHasPurchased(status.hasPurchased) })
      .catch(() => { /* sem status, mantém o fluxo de compra */ })
    return () => { active = false }
  }, [book.id, isAuthenticated])
  const members = book.comboBooks ?? []
  const [open, setOpen] = useState<Record<number, boolean>>({ 0: true })

  // API é inconsistente sobre qual campo é o maior; usar min/max em vez de confiar no nome do campo
  const sum = members.reduce((acc, m) => acc + Number(m.price), 0)
  const anchorRaw = book.originalPrice ? Math.max(book.price, book.originalPrice) : sum
  const price = book.originalPrice ? Math.min(book.price, book.originalPrice) : book.price
  const anchor = anchorRaw > price ? anchorRaw : 0
  const savings = anchor > 0 ? anchor - price : 0
  const discount = anchor > 0 ? Math.round((savings / anchor) * 100) : 0

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-6 py-8 pb-16">
        <Button variant="ghost" size="sm" onClick={onBack} className="mb-6 cursor-pointer">
          <ArrowLeft className="h-4 w-4 mr-2" />Voltar
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-12 items-start">
          <div className="flex flex-col gap-12">
            <div className="grid grid-cols-1 sm:grid-cols-[240px_minmax(0,1fr)] gap-8 items-start">
              <div className="relative pt-3 w-60 max-w-full">
                <div className="absolute top-0 left-[18px] right-[18px] h-[30px] rounded-t-xl border border-b-0 border-[oklch(0.83_0.11_80/0.14)] bg-muted/60" />
                <div className="absolute top-1.5 left-[9px] right-[9px] h-[30px] rounded-t-xl border border-b-0 border-[oklch(0.83_0.11_80/0.2)] bg-muted/80" />
                <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted shadow-[inset_0_0_0_1px_oklch(0.83_0.11_80/0.32),0_10px_30px_rgba(0,0,0,0.5)]">
                  <img src={book.cover} alt={book.title} className="h-full w-full object-cover" />
                  {discount > 0 && (
                    <span className="absolute top-3.5 left-3.5 rounded-md bg-red-600 px-2 py-0.5 text-xs font-bold text-white shadow-md shadow-red-900/50">
                      -{discount}% OFF
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-4 pt-3">
                <div className="inline-flex self-start items-center gap-1.5 rounded-full bg-amber-400/10 px-2.5 py-1 text-xs font-semibold tracking-wide text-amber-700 dark:text-amber-200 ring-1 ring-inset ring-amber-300/30">
                  <Layers className="h-3.5 w-3.5" />
                  Combo{members.length > 0 && ` · ${members.length} ${members.length === 1 ? 'ebook' : 'ebooks'}`}
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold leading-[1.15] text-balance">{book.title}</h1>
                <p className="text-base leading-relaxed text-muted-foreground text-pretty whitespace-pre-line line-clamp-4">{htmlToPlainText(book.description)}</p>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium text-foreground">{book.rating}</span>
                  ({book.reviewCount ?? 0} avaliações)
                </div>
              </div>
            </div>

            {htmlToPlainText(book.description) && (
              <section className="flex flex-col gap-4">
                <h2 className="text-xl font-semibold">Sobre o combo</h2>
                <div className="rounded-2xl border bg-card p-5">
                  <RichText html={book.description} className="text-[15px] text-muted-foreground" />
                </div>
              </section>
            )}

            <section className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-xl font-semibold">Ebooks incluídos</h2>
                <span className="text-sm text-muted-foreground">Clique para ver o conteúdo de cada um</span>
              </div>
              <div className="overflow-hidden rounded-2xl border bg-card">
                {members.map((m, i) => {
                  const isOpen = !!open[i]
                  return (
                    <div key={m.id} className="border-b border-border/60">
                      <div
                        onClick={() => setOpen(s => ({ ...s, [i]: !s[i] }))}
                        className="grid grid-cols-[28px_54px_minmax(0,1fr)_auto_20px] items-center gap-4 px-5 py-4 cursor-pointer hover:bg-muted/40"
                      >
                        <span className="font-mono text-[13px] text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
                        <img src={m.cover} alt="" className="h-[72px] w-[54px] rounded-md object-cover bg-muted" />
                        <div className="min-w-0">
                          <div className="mb-1 text-[15px] font-semibold">{m.title}</div>
                          <div className="text-[13px] text-muted-foreground">{m.author}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[13px] text-muted-foreground line-through">R$ {fmt(Number(m.price))}</div>
                          <div className="text-xs text-muted-foreground/70">avulso</div>
                        </div>
                        {isOpen ? <ChevronUp className="h-[18px] w-[18px] text-muted-foreground" /> : <ChevronDown className="h-[18px] w-[18px] text-muted-foreground" />}
                      </div>
                      {isOpen && (
                        <div className="flex flex-col gap-3.5 px-5 pb-5 sm:pl-[134px]">
                          {htmlToPlainText(m.description) && <p className="text-sm leading-relaxed text-muted-foreground text-pretty whitespace-pre-line line-clamp-6">{htmlToPlainText(m.description)}</p>}
                          <button
                            type="button"
                            onClick={() => onOpenBook(m.id)}
                            className="self-start text-[13px] font-medium hover:underline cursor-pointer"
                          >
                            Ver página do ebook →
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
                <div className="flex items-center justify-between bg-muted/30 px-5 py-4 text-sm">
                  <span className="text-muted-foreground">Comprando separado: <span className="line-through">R$ {fmt(sum)}</span></span>
                  <span>No combo: <b className="font-bold">R$ {fmt(price)}</b></span>
                </div>
              </div>
            </section>

            {children}
          </div>

          <aside className="lg:sticky lg:top-6 mt-3 flex flex-col gap-5 rounded-2xl border bg-card p-6">
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] text-muted-foreground">Preço do combo</span>
              <div className="flex items-baseline gap-2.5">
                <span className="text-[32px] font-bold tracking-tight">R$ {fmt(price)}</span>
                {anchor > 0 && <span className="text-base text-muted-foreground line-through">R$ {fmt(anchor)}</span>}
              </div>
              {savings > 0 && (
                <span className="mt-1 self-start rounded-md bg-green-500/10 px-2.5 py-1 text-[13px] font-medium text-green-600 dark:text-green-300">
                  Você economiza R$ {fmt(savings)} ({discount}%)
                </span>
              )}
            </div>
            {hasPurchased ? (
              <Button className="h-10 w-full cursor-pointer" onClick={() => router.push(`/library/combo/${book.id}`)}>
                <Check className="h-4 w-4 mr-1.5" /> Você já tem este combo · Abrir
              </Button>
            ) : (
              <Button className="h-10 w-full cursor-pointer" onClick={() => onPurchase(book.id)}>Comprar combo</Button>
            )}
            <div className="h-px bg-border" />
            <div className="flex flex-col gap-3">
              <span className="text-[13px] font-semibold">Você recebe</span>
              {perks.map(p => (
                <div key={p} className="flex gap-2.5 text-sm leading-snug text-foreground/80">
                  <Check className="mt-px h-4 w-4 flex-shrink-0 text-green-500" />{p}
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
