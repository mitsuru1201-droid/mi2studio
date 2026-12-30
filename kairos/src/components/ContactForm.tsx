'use client'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { INQUIRY_TYPES, LIMIT, readContact, type ContactErrors, type ContactFields } from '@/lib/contact'
import { useLang } from '@/i18n/provider'

type State = 'idle' | 'sending' | 'sent' | 'not_connected' | 'failed'
const FIELDS: { k: keyof ContactFields; label: string; type?: string; auto?: string; required?: boolean }[] = [
  { k: 'name', label: 'Name', auto: 'name', required: true },
  { k: 'company', label: 'Company', auto: 'organization' },
  { k: 'email', label: 'Email', type: 'email', auto: 'email', required: true },
]

export function ContactForm({ connected }: { connected: boolean }) {
  const { lang, t } = useLang()
  const c = t.contact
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
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...values, lang }) })
      const body = await res.json().catch(() => ({}))
      if (res.status === 422 && body.errors) return show(body.errors)
      // サーバーが送信先への到達を確認できたときだけ「送信しました」にする
      if (res.ok && body.ok === true) { next = 'sent'; el.reset() }
      else if (body.error === 'not_connected') next = 'not_connected'
    } catch { /* 通信エラーは failed のまま */ }
    setState(next)
    requestAnimationFrame(() => status.current?.focus())
  }

  const message = (k: keyof ContactFields) =>
    errors[k] === 'long' ? c.errors.long.replace('{n}', String(LIMIT[k])) : errors[k] === 'format' ? c.errors.format : c.errors[k]
  const err = (k: keyof ContactFields) => errors[k] && <p id={`${k}-error`} className="mt-2 text-[14px] font-bold leading-snug text-signal">{message(k)}</p>
  const aria = (k: keyof ContactFields) => ({ 'aria-invalid': Boolean(errors[k]), 'aria-describedby': errors[k] ? `${k}-error` : undefined })
  const label = (k: keyof ContactFields, en: string, req?: boolean) => (
    <label htmlFor={k} className="flex items-baseline gap-3 leading-snug">
      <span lang="en" className="text-[16px] font-bold [font-stretch:118%]">{en}</span>
      <span className="soft text-[13px]">{c.fields[k]}{req ? c.required : c.optional}</span>
    </label>
  )

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-9">
      {!connected && (
        <p className="border-l-4 border-paper bg-graphite px-5 py-4 text-[14px] leading-relaxed">{c.offline}</p>
      )}
      {FIELDS.map((f) => (
        <div key={f.k}>
          {label(f.k, f.label, f.required)}
          <input id={f.k} name={f.k} type={f.type ?? 'text'} autoComplete={f.auto} required={f.required} className="field" {...aria(f.k)} />
          {err(f.k)}
        </div>
      ))}
      <div>
        {label('type', 'Inquiry Type', true)}
        <div className="relative">
          <select id="type" name="type" defaultValue="" required className="field pr-10" {...aria('type')}>
            <option value="" disabled>{c.choose}</option>
            {INQUIRY_TYPES.map((x, i) => <option key={x} value={x}>{c.types[i]}</option>)}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-1 top-[18px]" />
        </div>
        {err('type')}
      </div>
      <div>
        {label('message', 'Message', true)}
        <textarea id="message" name="message" required rows={6} className="field" {...aria('message')} />
        {err('message')}
      </div>
      <div className="absolute -left-[9999px]" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" disabled={state === 'sending'} className="flex min-h-[76px] w-full items-center justify-between bg-signal px-7 text-[19px] font-bold text-ink transition-colors [font-stretch:118%] hover:bg-concrete disabled:opacity-60">
        {state === 'sending' ? c.sending : c.send}
        <ArrowUpRight aria-hidden size={28} />
      </button>
      <div ref={status} tabIndex={-1} role="status" className="outline-none">
        {state === 'sent' && <p className="lead">{c.sent}</p>}
        {state === 'not_connected' && <p className="font-bold">{c.notConnected}</p>}
        {state === 'failed' && <p className="font-bold">{c.failed}</p>}
      </div>
    </form>
  )
}
