import door from '@/assets/img/door.jpg'
import { ContactForm } from './ContactForm'
import { Parallax } from './Parallax'
import { Lines, Reveal } from './Reveal'

export function Contact({ as = 'h2' }: { as?: 'h1' | 'h2' }) {
  return (
    <section id="contact" className="tone-ink grid lg:grid-cols-2">
      <div className="relative">
        <Parallax src={door} alt="" sizes="(min-width: 64rem) 50vw, 100vw" className="h-[72svh] lg:sticky lg:top-0 lg:h-svh" />
        <div className="absolute inset-x-0 top-0 h-3/5 bg-linear-to-b from-ink via-ink/70 to-transparent lg:hidden" />
        <div className="absolute inset-x-0 top-0 lg:bottom-0"><div className="gutter pt-28 lg:sticky lg:top-0 lg:pt-32"><Lines as={as} lines={['LET’S CREATE', 'SOMETHING NEW.']} className="display-lg lg:text-[clamp(38px,3.8vw,78px)]" /></div></div>
      </div>
      <div className="gutter py-16 lg:py-32">
        <Reveal className="mx-auto max-w-[640px]">
          <p className="lead">新しいビジネスの可能性を、一緒に考えませんか。</p>
          <div className="soft mb-14 mt-5 space-y-3">
            <p>事業開発、ブランド創造、マーケティング、AI活用。まだ明確な構想になっていなくても構いません。</p>
            <p>まずは、あなたのアイデアを聞かせてください。</p>
          </div>
          <ContactForm connected={Boolean(process.env.CONTACT_WEBHOOK_URL)} />
        </Reveal>
      </div>
    </section>
  )
}
