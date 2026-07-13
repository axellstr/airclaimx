'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export function PageFocus() {
  const pathname = usePathname()

  useEffect(() => {
    const heading = document.querySelector<HTMLElement>('h1')
    heading?.focus({ preventScroll: true })
  }, [pathname])

  return null
}
