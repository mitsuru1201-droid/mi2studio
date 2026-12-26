import { formConnected, homeMeta } from '@/routes'
import Home from '@/views/Home'

export const metadata = homeMeta('ja')
export default function Page() {
  return <Home connected={formConnected()} />
}
