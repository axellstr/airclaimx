import Link from 'next/link'
import Image from 'next/image'
import { cookies } from 'next/headers'

import { HeroVideo } from '@/components/HeroVideo'
import { Button } from '@/components/ui/button'
import { AUTH_COOKIE_NAME, parseAuthUser } from '@/lib/auth-cookie'

export default function LandingPage() {
  const user = parseAuthUser(cookies().get(AUTH_COOKIE_NAME)?.value)
  const dashboardHref =
    user?.role === 'operator' || user?.role === 'admin'
      ? '/ops/missions'
      : '/dashboard'

  return (
    <div className="relative h-dvh overflow-hidden bg-black">
      <HeroVideo />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"
        aria-hidden
      />

      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center">
            <Image
              src="/CLAIM.svg"
              alt="AirClaim X"
              width={157}
              height={24}
              className="h-6 w-auto"
              priority
            />
          </Link>
          <div className="flex items-center gap-3">
            {user ? (
              <Button
                asChild
                className="bg-white font-bold text-black hover:bg-white/90"
              >
                <Link href={dashboardHref}>Go to dashboard</Link>
              </Button>
            ) : (
              <>
                <Button
                  variant="ghost"
                  asChild
                  className="text-white hover:bg-white/10 hover:text-white"
                >
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button
                  asChild
                  className="bg-white font-bold text-black hover:bg-white/90"
                >
                  <Link href="/login?demo=client">View demo</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="relative z-10 flex h-dvh flex-col justify-end px-6 pb-12 text-white md:pb-16"
      >
        <div className="mx-auto w-full max-w-6xl">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
            Drone inspection for insurers.  <br /> Automated site inspections, <br /> from request to report.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/75">
            Submit inspection requests, track drone missions in real time, and
            receive AI-assisted damage reports — all in one platform.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            {user ? (
              <Button
                size="lg"
                asChild
                className="bg-white font-bold text-black hover:bg-white/90"
              >
                <Link href={dashboardHref}>Open dashboard</Link>
              </Button>
            ) : (
              <>
                <Button
                  size="lg"
                  asChild
                  className="bg-white font-bold text-black hover:bg-white/90"
                >
                  <Link href="/login?demo=client">View demo</Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="border-white bg-transparent text-white hover:bg-white/10"
                >
                  <Link href="/signup">Create account</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
