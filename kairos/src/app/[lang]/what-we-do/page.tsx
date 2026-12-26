import { pageMeta, type LangProps } from '@/routes'

export const generateMetadata = async ({ params }: LangProps) => pageMeta((await params).lang, 'whatWeDo')
export { default } from '@/views/WhatWeDo'
