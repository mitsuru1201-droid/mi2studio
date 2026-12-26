import type { ProjectSlug } from '@/content/projects'
import type { Lang } from '@/i18n/config'
import { projectMeta, slugParams } from '@/routes'
import Project from '@/views/Project'

type Props = { params: Promise<{ lang: Lang; slug: ProjectSlug }> }
export const dynamicParams = false
export const generateStaticParams = slugParams
export const generateMetadata = async ({ params }: Props) => {
  const { lang, slug } = await params
  return projectMeta(lang, slug)
}

export default async function Page({ params }: Props) {
  return <Project slug={(await params).slug} />
}
