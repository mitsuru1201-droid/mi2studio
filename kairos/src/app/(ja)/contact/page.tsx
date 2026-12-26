import { Contact } from '@/components/Contact'
import { formConnected, pageMeta } from '@/routes'

export const metadata = pageMeta('ja', 'contact')
export default function Page() {
  return <Contact as="h1" connected={formConnected()} />
}
