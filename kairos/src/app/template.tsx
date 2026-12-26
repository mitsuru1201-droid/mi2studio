'use client'
import { useEffect, useState } from 'react'

let visited = false

/** ページ移動の演出。最初の表示では動かさない（表示速度を優先） */
export default function Template({ children }: { children: React.ReactNode }) {
  const [enter] = useState(visited)
  useEffect(() => { visited = true }, [])
  return <div className={enter ? 'page-enter' : undefined}>{children}</div>
}
