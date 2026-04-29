"use client"
import React, { useState } from "react"
import { motion } from "framer-motion"
import SourceModal from "./SourceModal"

type Source = {
  id?: string
  path?: string
  score?: number
  text?: string
  type?: 'vector' | 'graph'
}

export default function SourcesPanel({ open, onClose, sources = [] }: { open: boolean; onClose: () => void; sources?: Source[] }) {
  const [active, setActive] = useState<Source | null>(null)

  return (
    <>
      <motion.aside
        initial={{ x: 320, opacity: 0 }}
        animate={{ x: open ? 0 : 320, opacity: open ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="absolute right-0 top-0 w-full md:w-[360px] h-full bg-[var(--bg-surface)] border-l border-[var(--border)] p-4"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">Sources</h3>
          <button onClick={onClose} aria-label="Close sources" className="text-[var(--text-secondary)]">Close</button>
        </div>

        <div className="space-y-3">
          {sources.length === 0 && <div className="text-sm text-[var(--text-secondary)]">No sources available for this response.</div>}
          {sources.map((s, i) => (
            <div key={s.id || i} className="p-3 rounded-md bg-[var(--bg-elevated)] border border-[var(--border)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileIcon path={s.path || ''} />
                  <div className="text-xs text-[var(--text-secondary)] font-mono truncate max-w-[200px]">{s.path}</div>
                </div>
                <div className="w-20">
                  <ScoreBar score={s.score ?? 0} />
                </div>
              </div>
              <div className="text-sm mt-2 text-[var(--text-primary)] line-clamp-2">{s.text}</div>
              <div className="mt-3 flex items-center gap-2">
                <button onClick={() => setActive(s)} className="text-sm px-2 py-1 rounded bg-[var(--bg-primary)] border border-[var(--border)]">View in context</button>
                <span className="text-xs text-[var(--text-secondary)] px-2 py-1 rounded bg-[var(--bg-elevated)]">{s.type}</span>
              </div>
            </div>
          ))}
        </div>
      </motion.aside>

      <SourceModal source={active} onClose={() => setActive(null)} />
    </>
  )
}

function FileIcon({ path }: { path: string }) {
  const ext = path.split('.').pop() || ''
  const map: Record<string, string> = { py: '🐍', ts: '📘', js: '📘', md: '📄', txt: '📄' }
  return <div className="w-6 h-6 text-sm">{map[ext] ?? '📄'}</div>
}

function ScoreBar({ score }: { score: number }) {
  const color = score > 0.8 ? 'bg-emerald-400' : score > 0.5 ? 'bg-yellow-400' : 'bg-rose-400'
  const pct = Math.round(Math.min(1, Math.max(0, score)) * 100)
  return (
    <div className="w-full h-2 bg-[rgba(255,255,255,0.03)] rounded">
      <div className={`${color} h-2 rounded`} style={{ width: `${pct}%` }} />
    </div>
  )
}
