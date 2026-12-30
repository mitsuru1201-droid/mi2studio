import type { StaticImageData } from 'next/image'
import type { Dict } from '@/i18n/ja'
import awareness from '@/assets/img/awareness.jpg'
import resonance from '@/assets/img/resonance.jpg'
import sales from '@/assets/img/sales.jpg'
import talent from '@/assets/img/talent.jpg'

/** 文章は src/i18n の各言語の辞書にある */
export type Service = {
  id: keyof Dict['services']
  title: string[]
  image: StaticImageData
  layout: 'wide' | 'left' | 'right'
  tone: 'ink' | 'silver' | 'coal'
}

export const services: Service[] = [
  { id: 'awareness', title: ['AWARENESS'], image: awareness, layout: 'wide', tone: 'ink' },
  { id: 'resonance', title: ['RESONANCE'], image: resonance, layout: 'left', tone: 'silver' },
  { id: 'sales', title: ['SALES'], image: sales, layout: 'wide', tone: 'ink' },
  { id: 'talent', title: ['SHARED', 'TALENT'], image: talent, layout: 'right', tone: 'coal' },
]
