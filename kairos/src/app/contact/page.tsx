import type { Metadata } from 'next'
import { Contact } from '@/components/Contact'

export const metadata: Metadata = {
  title: 'CONTACT',
  description: '事業開発、ブランド創造、マーケティング、AI活用のご相談はこちらから。まだ明確な構想になっていなくても構いません。',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return <Contact as="h1" />
}
