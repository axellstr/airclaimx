import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'New Request',
}

export default function RequestLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
