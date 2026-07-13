import Link from 'next/link'
import { PlaneIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-surface-base px-6 text-center">
      <PlaneIcon className="h-12 w-12 text-brand" />
      <h1 className="mt-4 text-2xl font-bold text-content-primary">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-content-secondary">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Button className="mt-6" asChild>
        <Link href="/">Go home</Link>
      </Button>
    </div>
  )
}
