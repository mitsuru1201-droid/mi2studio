import { NextResponse } from 'next/server'
import { LANGS, type Lang } from '@/i18n/config'
import { readContact } from '@/lib/contact'

export async function POST(req: Request) {
  const body: unknown = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'invalid' }, { status: 400 })

  // 人には見えない欄。入力があれば自動投稿とみなす
  if ((body as Record<string, unknown>).website) return NextResponse.json({ error: 'invalid' }, { status: 400 })

  const { data, errors } = readContact(body)
  if (Object.keys(errors).length) return NextResponse.json({ error: 'validation', errors }, { status: 422 })

  // どの言語のページから届いたか（返信する言語の目安）
  const sent = (body as Record<string, unknown>).lang as Lang
  const lang = LANGS.includes(sent) ? sent : 'ja'

  const url = process.env.CONTACT_WEBHOOK_URL
  if (!url) return NextResponse.json({ error: 'not_connected' }, { status: 503 })

  try {
    const token = process.env.CONTACT_WEBHOOK_TOKEN
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ ...data, lang, source: 'kairos-website', sentAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) throw new Error(`webhook responded ${res.status}`)
  } catch (e) {
    console.error('[contact]', e instanceof Error ? e.message : 'failed')
    return NextResponse.json({ error: 'delivery_failed' }, { status: 502 })
  }
  return NextResponse.json({ ok: true })
}
