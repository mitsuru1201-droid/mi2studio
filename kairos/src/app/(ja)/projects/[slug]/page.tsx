import type { ProjectSlug } from '@/content/projects'
import { projectMeta, slugParams } from '@/routes'
import Project from '@/views/Project'

type Props = { params: Promise<{ slug: ProjectSlug }> }
export const dynamicParams = false
export const generateStaticParams = slugParams
export const generateMetadata = async ({ params }: Props) => projectMeta('ja', (await params).slug)

export default async function Page({ params }: Props) {
  return <Project slug={(await params).slug} />
}
