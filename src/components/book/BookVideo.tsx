'use client'
import { useState } from 'react'
import { Play } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/Dialog'

interface BookVideoProps {
  videoUrl: string
  bookTitle: string
}

type ParsedVideo =
  | { provider: 'youtube'; id: string }
  | { provider: 'vimeo'; id: string }

function parseVideoUrl(raw: string): ParsedVideo | null {
  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
  } catch {
    return null
  }

  const host = url.hostname.replace(/^(www|m)\./, '').toLowerCase()
  const parts = url.pathname.split('/').filter(Boolean)
  const isYoutubeId = (v?: string | null): v is string => !!v && /^[\w-]{11}$/.test(v)

  if (host === 'youtu.be' && isYoutubeId(parts[0])) return { provider: 'youtube', id: parts[0] }

  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id = parts[0] === 'watch'
      ? url.searchParams.get('v')
      : ['embed', 'shorts', 'live', 'v'].includes(parts[0]) ? parts[1] : null
    if (isYoutubeId(id)) return { provider: 'youtube', id }
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = parts.find(p => /^\d{6,12}$/.test(p))
    if (id) return { provider: 'vimeo', id }
  }

  return null
}

export default function BookVideo({ videoUrl, bookTitle }: BookVideoProps) {
  const [open, setOpen] = useState(false)
  const video = parseVideoUrl(videoUrl)
  if (!video) return null

  const embedSrc = video.provider === 'youtube'
    ? `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1`
    : `https://player.vimeo.com/video/${video.id}?dnt=1&autoplay=1`

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Assistir ao vídeo de ${bookTitle}`}
        className="group relative block aspect-video w-full cursor-pointer overflow-hidden rounded-xl border border-border bg-black"
      >
        {/* Vimeo não expõe miniatura sem API: fica só o fundo escuro com o play */}
        {video.provider === 'youtube' && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <span className="absolute inset-0 bg-black/60 transition-colors group-hover:bg-black/50" />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-black shadow-xl transition-transform duration-300 group-hover:scale-110">
            <Play className="h-6 w-6 translate-x-0.5 fill-current" />
          </span>
        </span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton
          className="w-[calc(100%-2rem)] max-w-4xl gap-0 overflow-hidden border-0 bg-black p-0 sm:max-w-4xl"
        >
          <DialogTitle className="sr-only">Vídeo de {bookTitle}</DialogTitle>
          <DialogDescription className="sr-only">Vídeo de apresentação do ebook</DialogDescription>
          <div className="aspect-video w-full">
            <iframe
              src={embedSrc}
              title={`Vídeo de ${bookTitle}`}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
