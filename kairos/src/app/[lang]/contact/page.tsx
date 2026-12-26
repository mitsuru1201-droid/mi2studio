import { Contact } from '@/components/Contact'
import { formConnected, pageMeta, type LangProps } from '@/routes'

export const generateMetadata = async ({ params }: LangProps) => pageMeta((await params).lang, 'contact')
export default function Page() {
  return <Contact as="h1" connected={formConnected()} />
}
