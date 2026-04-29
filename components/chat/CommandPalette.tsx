"use client"
import React, { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, FilePlus, Layers, Zap, Book, Command } from "lucide-react"

type Item = {
  id: string
  group: string
  label: string
  hint?: string
  icon?: React.ReactNode
  action?: () => void
}

const QUICK_ACTIONS: Item[] = [
  { id: 'new', group: 'Quick Actions', label: 'New Chat', hint: 'N', icon: <FilePlus />, action: () => window.location.assign('/chat') },
  { id: 'graph', group: 'Quick Actions', label: 'View Knowledge Graph', hint: 'G', icon: <Layers />, action: () => window.location.assign('/explore') },
  { id: 'eval', group: 'Quick Actions', label: 'Run Eval', hint: 'E', icon: <Zap />, action: () => window.location.assign('/dashboard') },
  { id: 'switch', group: 'Quick Actions', label: 'Switch Model', hint: 'M', icon: <Command />, action: () => alert('Switch model (stub)') },
]

const RECENT_SESSIONS: Item[] = [
  { id: 's1', group: 'Recent Sessions', label: 'Auth Middleware Audit', icon: <Book />, action: () => window.location.assign('/chat') },
]

const DOCS: Item[] = [
  { id: 'd1', group: 'Docs', label: 'README Architecture', icon: <Book />, action: () => window.open('/README.md', '_blank') },
]

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const allItems: Item[] = [...RECENT_SESSIONS, ...QUICK_ACTIONS, ...DOCS]

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener('open:command-palette', onOpen as EventListener)
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((s) => !s)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('open:command-palette', onOpen as EventListener)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
      setSelected(0)
      setQuery("")
    }
  }, [open])

  const results = allItems.filter((it) => it.label.toLowerCase().includes(query.toLowerCase()))

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected((s) => Math.min(s + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected((s) => Math.max(s - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const item = results[selected]
      if (item) {
        item.action?.()
        setOpen(false)
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 cmd-backdrop flex items-start justify-center pt-24 px-4"
        >
          <motion.div
            initial={{ y: -12, scale: 0.98, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -8, scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="w-full max-w-2xl bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg shadow-glow-accent overflow-hidden"
            role="dialog"
            aria-modal="true"
          >
            <div className="p-4">
              <div className="flex items-center gap-3">
                <Search />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Ask, search, or jump to..."
                  className="flex-1 bg-transparent outline-none text-lg placeholder:text-[var(--text-secondary)]"
                  aria-label="Command palette input"
                />
                <div className="text-sm text-[var(--text-secondary)]">Press <span className="font-medium">⌘K</span></div>
              </div>
            </div>

            <div className="max-h-80 overflow-auto border-t border-[var(--border)]">
              {['Recent Sessions', 'Quick Actions', 'Docs'].map((group) => {
                const groupItems = results.filter((r) => r.group === group)
                if (groupItems.length === 0) return null
                return (
                  <div key={group} className="px-3 py-2">
                    <div className="text-xs text-[var(--text-secondary)] uppercase font-semibold mb-2">{group}</div>
                    <ul role="listbox" aria-label={group}>
                      {groupItems.map((it, idx) => {
                        const index = results.indexOf(it)
                        const active = index === selected
                        return (
                          <li
                            key={it.id}
                            onMouseEnter={() => setSelected(index)}
                            onClick={() => { it.action?.(); setOpen(false) }}
                            className={`flex items-center justify-between gap-3 px-3 py-2 rounded-md cursor-pointer ${active ? 'bg-[var(--bg-elevated)]' : 'hover:bg-[var(--bg-elevated)]'}`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-7 h-7 rounded-md bg-[var(--bg-primary)] flex items-center justify-center">{it.icon}</div>
                              <div className="font-medium">{it.label}</div>
                            </div>
                            {it.hint && <div className="text-sm text-[var(--text-secondary)] px-2 py-1 rounded bg-[var(--bg-elevated)]">{it.hint}</div>}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
