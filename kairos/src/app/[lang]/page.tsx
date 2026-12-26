import { formConnected, homeMeta, type LangProps } from '@/routes'
import Home from '@/views/Home'

export const generateMetadata = async ({ params }: LangProps) => homeMeta((await params).lang)
export default function Page() {
  return <Home connected={formConnected()} />
}
