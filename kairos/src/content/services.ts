import type { StaticImageData } from 'next/image'
import type { Dict } from '@/i18n/ja'
import towers from '@/assets/img/towers.jpg'
import fabric from '@/assets/img/fabric.jpg'
import city from '@/assets/img/city.jpg'
import screen from '@/assets/img/screen.jpg'

/** 文章は src/i18n の各言語の辞書にある */
export type Service = {
  id: keyof Dict['services']
  title: string[]
  image: StaticImageData
  layout: 'wide' | 'left' | 'right'
  tone: 'ink' | 'concrete' | 'paper'
}

export const services: Service[] = [
  {
    id: 'business-development',
    title: ['BUSINESS', 'DEVELOPMENT'],
    image: towers,
    layout: 'wide',
    tone: 'ink',
  },
  {
    id: 'brand-ip',
    title: ['BRAND & IP', 'CREATION'],
    image: fabric,
    layout: 'left',
    tone: 'concrete',
  },
  {
    id: 'ai-marketing',
    title: ['AI MARKETING', '& GROWTH'],
    image: city,
    layout: 'wide',
    tone: 'ink',
  },
  {
    id: 'creative-digital',
    title: ['CREATIVE & DIGITAL', 'SOLUTIONS'],
    image: screen,
    layout: 'right',
    tone: 'paper',
  },
]
