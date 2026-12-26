import { pageMeta, type LangProps } from '@/routes'

export const generateMetadata = async ({ params }: LangProps) => pageMeta((await params).lang, 'approach')
export { default } from '@/views/Approach'
