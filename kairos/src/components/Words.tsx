'use client'
import { Reveal } from './Reveal'
import { useLang } from '@/i18n/provider'

const WORDS = ['HUMAN', 'AI', 'FERVOR']

/** KAIROSを支える3つの言葉。銀の帯で見せる。トップは1行だけ、ABOUTは説明つき */
export function Words({ brief }: { brief?: boolean }) {
  const { t } = useLang()
  return (
    <section className="tone-silver" aria-label={t.hero.join(' ')}>
      {t.about.words.map((w, i) => (
        <Reveal key={w.lead} className={`gutter grid border-b hair lg:grid-cols-[1.5fr_1fr] lg:gap-[5vw] ${brief ? 'gap-3 py-9 lg:items-center lg:py-14' : 'gap-5 py-14 lg:items-end lg:py-24'}`}>
          <h2 lang="en" className="display display-xl lg:text-[clamp(64px,7.2vw,146px)]">{WORDS[i]}</h2>
          <div><p className="lead">{w.lead}</p>{!brief && <p className="mt-3">{w.text}</p>}</div>
        </Reveal>
      ))}
    </section>
  )
}
