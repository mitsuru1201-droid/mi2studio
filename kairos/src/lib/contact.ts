export const INQUIRY_TYPES = [
  'Business Development',
  'Brand & Product Creation',
  'Influencer Collaboration',
  'AI Marketing',
  'Partnership',
  'Other',
] as const

export type ContactFields = { name: string; company: string; email: string; type: string; message: string }
export type ContactErrors = Partial<Record<keyof ContactFields, string>>

const LIMIT: Record<keyof ContactFields, number> = { name: 100, company: 150, email: 254, type: 60, message: 5000 }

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
  if (!data.name) errors.name = 'お名前を入力してください。'
  if (!data.email) errors.email = 'メールアドレスを入力してください。'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'メールアドレスの形式を確認してください。'
  if (!(INQUIRY_TYPES as readonly string[]).includes(data.type)) errors.type = 'ご相談の種類を選んでください。'
  if (!data.message) errors.message = 'ご相談内容を入力してください。'
  for (const k of Object.keys(LIMIT) as (keyof ContactFields)[]) {
    if (data[k].length > LIMIT[k]) errors[k] = `${LIMIT[k]}文字以内で入力してください。`
  }
  return { data, errors }
}
