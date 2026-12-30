'use client'
import contact from '@/assets/img/contact.jpg'
import { useLang } from '@/i18n/provider'
import { ContactForm } from './ContactForm'
import { Parallax } from './Parallax'
import { Lines, Reveal } from './Reveal'

export function Contact({ as = 'h2', connected }: { as?: 'h1' | 'h2'; connected: boolean }) {
  const { contact: c } = useLang().t
  return (
    <section id="contact" className="tone-ink grid lg:grid-cols-2">
      <div className="relative">
        <Parallax src={contact} alt="" sizes="(orientation: portrait) 240vw, 100vw" className="h-[72svh] lg:sticky lg:top-0 lg:h-svh" />
        <div className="absolute inset-x-0 top-0 h-3/5 bg-linear-to-b from-ink via-ink/70 to-transparent lg:hidden" />
        <div className="absolute inset-x-0 top-0 lg:bottom-0"><div className="gutter pt-28 lg:sticky lg:top-0 lg:h-svh lg:bg-linear-to-b lg:from-ink/90 lg:via-ink/50 lg:via-30% lg:to-transparent lg:to-50% lg:pt-32"><Lines as={as} lines={['LET’S CREATE', 'SOMETHING', 'OF VALUE.']} className="display-lg lg:text-[clamp(38px,3.8vw,78px)]" /></div></div>
      </div>
      <div className="gutter py-16 lg:py-32">
        <Reveal className="mx-auto max-w-[640px]">
          <p className="lead">{c.lead}</p>
          <div className="soft mb-14 mt-5 space-y-3">
            {c.body.map((x) => <p key={x}>{x}</p>)}
          </div>
          <ContactForm connected={connected} />
        </Reveal>
      </div>
    </section>
  )
}
