export default function LandingLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      <link rel="preload" as="video" href="/hero.mp4" type="video/mp4" />
      {children}
    </>
  )
}
