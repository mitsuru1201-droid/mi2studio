import { pageMeta, type LangProps } from '@/routes'

export const generateMetadata = async ({ params }: LangProps) => pageMeta((await params).lang, 'projects')
export { default } from '@/views/Projects'
