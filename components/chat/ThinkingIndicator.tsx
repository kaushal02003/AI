"use client"
import React from "react"
import { motion } from "framer-motion"

export default function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1">
        <Dot delay={0} />
        <Dot delay={0.15} />
        <Dot delay={0.3} />
      </div>
      <div className="text-sm text-[var(--text-secondary)]">Searching codebase...</div>
    </div>
  )
}

function Dot({ delay }: { delay: number }) {
  return (
    <motion.span
      className="w-2 h-2 bg-[var(--text-primary)] rounded-full"
      animate={{ opacity: [0.2, 1, 0.2] }}
      transition={{ repeat: Infinity, duration: 1.2, delay }}
    />
  )
}
