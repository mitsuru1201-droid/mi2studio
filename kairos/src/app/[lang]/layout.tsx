import { Shell, baseMetadata } from '@/components/Shell'
import type { Lang } from '@/i18n/config'
import { langParams, type LangProps } from '@/routes'

export { viewport } from '@/components/Shell'
export const dynamicParams = false
export const generateStaticParams = langParams
export const generateMetadata = async ({ params }: LangProps) => baseMetadata((await params).lang)

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  return <Shell lang={(await params).lang as Lang}>{children}</Shell>
}
