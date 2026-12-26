'use client'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { INQUIRY_TYPES, readContact, type ContactErrors, type ContactFields } from '@/lib/contact'

type State = 'idle' | 'sending' | 'sent' | 'not_connected' | 'failed'
const FIELDS: { k: keyof ContactFields; label: string; ja: string; type?: string; auto?: string; required?: boolean }[] = [
  { k: 'name', label: 'Name', ja: 'お名前', auto: 'name', required: true },
  { k: 'company', label: 'Company', ja: '会社名・屋号', auto: 'organization' },
  { k: 'email', label: 'Email', ja: 'メールアドレス', type: 'email', auto: 'email', required: true },
]

export function ContactForm({ connected }: { connected: boolean }) {
  const form = useRef<HTMLFormElement>(null)
  const status = useRef<HTMLDivElement>(null)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [state, setState] = useState<State>('idle')

  // /contact?type=Partnership のように、来た場所に合わせて種別を選んでおく
  useEffect(() => {
    const t = new URLSearchParams(location.search).get('type')
    const sel = form.current?.elements.namedItem('type')
    if (t && sel instanceof HTMLSelectElement && (INQUIRY_TYPES as readonly string[]).includes(t)) sel.value = t
  }, [])

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state === 'sending') return
    const el = e.currentTarget
    const values = Object.fromEntries(new FormData(el))
    const show = (errs: ContactErrors) => {
      setErrors(errs)
      setState('idle')
      const k = Object.keys(errs)[0]
      if (k) (el.elements.namedItem(k) as HTMLElement | null)?.focus()
    }
    const { errors: found } = readContact(values)
    if (Object.keys(found).length) return show(found)
    setErrors({})
    setState('sending')
    let next: State = 'failed'
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      const body = await res.json().catch(() => ({}))
      if (res.status === 422 && body.errors) return show(body.errors)
      // サーバーが送信先への到達を確認できたときだけ「送信しました」にする
      if (res.ok && body.ok === true) { next = 'sent'; el.reset() }
      else if (body.error === 'not_connected') next = 'not_connected'
    } catch { /* 通信エラーは failed のまま */ }
    setState(next)
    requestAnimationFrame(() => status.current?.focus())
  }

  const err = (k: keyof ContactFields) => errors[k] && <p id={`${k}-error`} className="mt-2 text-[14px] font-bold leading-snug text-signal">{errors[k]}</p>
  const aria = (k: keyof ContactFields) => ({ 'aria-invalid': Boolean(errors[k]), 'aria-describedby': errors[k] ? `${k}-error` : undefined })
  const label = (k: string, en: string, ja: string, req?: boolean) => (
    <label htmlFor={k} className="flex items-baseline gap-3 leading-snug">
      <span lang="en" className="text-[16px] font-bold [font-stretch:118%]">{en}</span>
      <span className="soft text-[13px]">{ja}{req ? '（必須）' : '（任意）'}</span>
    </label>
  )

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-9">
      {!connected && (
        <p className="border-l-4 border-paper bg-graphite px-5 py-4 text-[14px] leading-relaxed">このフォームは送信先の接続前です。入力内容はまだ送信されません。</p>
      )}
      {FIELDS.map((f) => (
        <div key={f.k}>
          {label(f.k, f.label, f.ja, f.required)}
          <input id={f.k} name={f.k} type={f.type ?? 'text'} autoComplete={f.auto} required={f.required} className="field" {...aria(f.k)} />
          {err(f.k)}
        </div>
      ))}
      <div>
        {label('type', 'Inquiry Type', 'ご相談の種類', true)}
        <div className="relative">
          <select id="type" name="type" defaultValue="" required className="field pr-10" {...aria('type')}>
            <option value="" disabled>選択してください</option>
            {INQUIRY_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-1 top-[18px]" />
        </div>
        {err('type')}
      </div>
      <div>
        {label('message', 'Message', 'ご相談内容', true)}
        <textarea id="message" name="message" required rows={6} className="field" {...aria('message')} />
        {err('message')}
      </div>
      <div className="absolute -left-[9999px]" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" disabled={state === 'sending'} className="flex min-h-[76px] w-full items-center justify-between bg-signal px-7 text-[19px] font-bold text-ink transition-colors [font-stretch:118%] hover:bg-paper disabled:opacity-60">
        {state === 'sending' ? '送信しています' : '相談を送る'}
        <ArrowUpRight aria-hidden size={28} />
      </button>
      <div ref={status} tabIndex={-1} role="status" className="outline-none">
        {state === 'sent' && <p className="lead">送信しました。ご連絡ありがとうございます。</p>}
        {state === 'not_connected' && <p className="font-bold">送信されていません。フォームの送信先がまだ接続されていないためです。入力内容はこの画面に残っています。</p>}
        {state === 'failed' && <p className="font-bold">送信できませんでした。入力内容は残っています。時間をおいて、もう一度お試しください。</p>}
      </div>
    </form>
  )
}
