import { pageMeta, type LangProps } from '@/routes'

export const generateMetadata = async ({ params }: LangProps) => pageMeta((await params).lang, 'about')
export { default } from '@/views/About'
