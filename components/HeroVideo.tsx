'use client'

import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

export function HeroVideo({ className }: { className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const playForward = () => {
      video.playbackRate = 1
      void video.play()
    }

    const onCanPlay = () => {
      setReady(true)
      playForward()
    }

    const onTimeUpdate = () => {
      const { currentTime, duration } = video
      if (!duration || !Number.isFinite(duration)) return

      if (video.playbackRate > 0 && currentTime >= duration - 0.05) {
        video.playbackRate = -1
        void video.play()
      } else if (video.playbackRate < 0 && currentTime <= 0.05) {
        playForward()
      }
    }

    video.addEventListener('canplay', onCanPlay)
    video.addEventListener('timeupdate', onTimeUpdate)

    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      onCanPlay()
    }

    return () => {
      video.removeEventListener('canplay', onCanPlay)
      video.removeEventListener('timeupdate', onTimeUpdate)
    }
  }, [])

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      playsInline
      preload="auto"
      poster="/hero-poster.jpg"
      className={cn(
        'absolute inset-0 h-full w-full object-cover transition-opacity duration-700',
        ready ? 'opacity-100' : 'opacity-0',
        className,
      )}
      aria-hidden
    >
      <source src="/hero.mp4" type="video/mp4" />
    </video>
  )
}
