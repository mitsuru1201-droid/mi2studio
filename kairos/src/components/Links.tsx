import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

export function Swap({ children }: { children: string }) {
  return (
    <span className="swap">
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  )
}

export function Go({ href, children, className }: { href: string; children: string; className?: string }) {
  return (
    <Link href={href} className={`go ${className ?? ''}`}>
      <i><ArrowUpRight size={22} strokeWidth={2} aria-hidden /></i>
      <Swap>{children}</Swap>
    </Link>
  )
}
