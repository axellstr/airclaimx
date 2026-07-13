import Link from 'next/link'
import { PlaneIcon } from 'lucide-react'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-surface-base p-6">
      <Link
        href="/"
        className="mb-8 flex items-center gap-2 text-content-primary transition-colors hover:text-brand"
      >
        <PlaneIcon className="h-6 w-6 text-brand" />
        <span className="text-lg font-semibold">AirClaim X</span>
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </div>
  )
}
