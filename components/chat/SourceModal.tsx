"use client"
import React from "react"
import { motion, AnimatePresence } from "framer-motion"

export default function SourceModal({ source, onClose }: { source: any; onClose: () => void }) {
  return (
    <AnimatePresence>
      {source && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <motion.div initial={{ scale: 0.97 }} animate={{ scale: 1 }} exit={{ scale: 0.97 }} transition={{ duration: 0.15 }} className="w-full max-w-3xl p-6 bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-sm text-[var(--text-secondary)]">{source.path}</div>
                <div className="font-semibold">Source chunk</div>
              </div>
              <button onClick={onClose} className="text-[var(--text-secondary)]">Close</button>
            </div>
            <div className="rounded bg-[var(--bg-elevated)] p-4 text-sm font-mono overflow-auto" style={{ maxHeight: '60vh' }}>
              <pre className="whitespace-pre-wrap">{source?.text}</pre>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
