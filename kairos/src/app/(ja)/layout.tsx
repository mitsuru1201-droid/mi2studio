import { Shell, baseMetadata } from '@/components/Shell'

export { viewport } from '@/components/Shell'
export const metadata = baseMetadata('ja')

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="ja">{children}</Shell>
}
