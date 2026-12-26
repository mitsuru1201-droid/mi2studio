export const INQUIRY_TYPES = [
  'Business Development',
  'Brand & Product Creation',
  'Influencer Collaboration',
  'AI Marketing',
  'Partnership',
  'Other',
] as const

export type ContactFields = { name: string; company: string; email: string; type: string; message: string }
/** 表示する文は言語ごとの辞書にある。ここでは理由だけを返す */
export type ContactErrors = Partial<Record<keyof ContactFields, 'required' | 'format' | 'long'>>

export const LIMIT: Record<keyof ContactFields, number> = { name: 100, company: 150, email: 254, type: 60, message: 5000 }

/** ブラウザとサーバーの両方で使う入力チェック */
export function readContact(input: unknown): { data: ContactFields; errors: ContactErrors } {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const get = (k: keyof ContactFields) => (typeof raw[k] === 'string' ? (raw[k] as string).trim() : '')
  const data: ContactFields = {
    name: get('name'),
    company: get('company'),
    email: get('email'),
    type: get('type'),
    message: get('message'),
  }
  const errors: ContactErrors = {}
  if (!data.name) errors.name = 'required'
  if (!data.email) errors.email = 'required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'format'
  if (!(INQUIRY_TYPES as readonly string[]).includes(data.type)) errors.type = 'required'
  if (!data.message) errors.message = 'required'
  for (const k of Object.keys(LIMIT) as (keyof ContactFields)[]) {
    if (data[k].length > LIMIT[k]) errors[k] = 'long'
  }
  return { data, errors }
}
