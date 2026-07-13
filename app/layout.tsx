import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'

import { PageFocus } from '@/components/page-focus'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'

import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
})

export const metadata: Metadata = {
  title: {
    default: 'AirClaim X',
    template: '%s · AirClaim X',
  },
  description: 'Automated drone inspection platform for insurance companies',
  applicationName: 'AirClaim X',
  openGraph: {
    title: 'AirClaim X',
    description: 'Automated drone inspection platform for insurance companies',
    siteName: 'AirClaim X',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'AirClaim X',
    description: 'Automated drone inspection platform for insurance companies',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans bg-surface-base text-content-primary`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-brand-foreground"
        >
          Skip to content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <PageFocus />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
