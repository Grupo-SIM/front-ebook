'use client'
import { useState } from 'react'
import { Play, Video } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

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
  const [playing, setPlaying] = useState(false)
  const video = parseVideoUrl(videoUrl)
  if (!video) return null

  const embedSrc = video.provider === 'youtube'
    ? `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=${playing ? 1 : 0}&rel=0&modestbranding=1`
    : `https://player.vimeo.com/video/${video.id}?dnt=1&autoplay=${playing ? 1 : 0}`

  // YouTube: mostra só a miniatura até o clique (não carrega o player pesado à toa).
  // Vimeo não expõe miniatura sem API, então o player é carregado direto (lazy).
  const showFacade = video.provider === 'youtube' && !playing

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Video className="h-5 w-5 text-primary" />
          Veja o vídeo deste ebook
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-lg ring-1 ring-border">
          {showFacade ? (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Assistir ao vídeo de ${bookTitle}`}
              className="group absolute inset-0 h-full w-full cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/95 text-black shadow-2xl transition-transform duration-300 group-hover:scale-110">
                  <Play className="h-8 w-8 translate-x-0.5 fill-current" />
                </span>
              </span>
            </button>
          ) : (
            <iframe
              src={embedSrc}
              title={`Vídeo de ${bookTitle}`}
              loading="lazy"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 h-full w-full border-0"
            />
          )}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Conheça o conteúdo antes de comprar.
        </p>
      </CardContent>
    </Card>
  )
}
