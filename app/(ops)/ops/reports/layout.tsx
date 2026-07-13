import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Report Review',
}

export default function ReportsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
