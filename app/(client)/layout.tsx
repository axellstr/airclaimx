import { MissionActivityToaster } from '@/components/client/MissionActivityToaster'

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <MissionActivityToaster />
      {children}
    </>
  )
}
