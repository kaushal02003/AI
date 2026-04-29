"use client"
import React, { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { Inter } from "next/font/google"
import { Code, Database, Layers } from "lucide-react"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" })

export default function HomePage() {
  const headline = "Ask your codebase anything."
  const [typed, setTyped] = useState("")
  const [done, setDone] = useState(false)

  useEffect(() => {
    let i = 0
    const interval = setInterval(() => {
      setTyped((t) => t + headline[i])
      i += 1
      if (i >= headline.length) {
        clearInterval(interval)
        setDone(true)
      }
    }, 40)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className={`min-h-screen flex items-center justify-center ${inter.variable}`}>
      <div className="relative w-full max-w-6xl px-6">
        {/* Animated orb */}
        <motion.div
          aria-hidden
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
          className="absolute -left-24 -top-24 w-96 h-96 rounded-full" 
          style={{
            background: 'radial-gradient(circle at 30% 30%, rgba(124,58,237,0.14), rgba(79,70,229,0.08) 30%, transparent 50%)',
            filter: 'blur(36px)'
          }}
        />

        <section className="pt-24 pb-12">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
              <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent)] to-indigo-400">{typed}</span>
              <span className="inline-block text-[var(--text-secondary)]">{!done && <span className="ml-1">▌</span>}</span>
            </h1>

            <AnimatePresence>
              {done && (
                <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.15 }} className="mt-4 text-lg text-[var(--text-secondary)]">
                  An agentic RAG copilot that understands your APIs, architecture, and dependencies.
                </motion.p>
              )}
            </AnimatePresence>

            <div className="mt-8 flex items-center justify-center gap-4">
              <Link href="/chat">
                <a className="shimmer inline-flex items-center gap-3 px-6 py-3 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] hover:shadow-glow-accent transition-transform transform-gpu">
                  <span className="font-medium">Start a session →</span>
                </a>
              </Link>
              <a className="px-4 py-3 rounded-full text-sm text-[var(--text-secondary)] bg-transparent border border-[var(--border)]">View docs</a>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              <FeatureCard title="Hybrid Retrieval" desc="Vector + graph search across your entire codebase" Icon={Database} />
              <FeatureCard title="Fine-tuned Understanding" desc="Domain-adapted LLM, not just a general model" Icon={Code} />
              <FeatureCard title="Cited Answers" desc="Every response shows which files and docs it pulled from" Icon={Layers} />
            </div>

            <div className="mt-10 text-sm text-[var(--text-secondary)]">Press <span className="inline-block px-2 py-1 bg-[var(--bg-elevated)] rounded">⌘K</span> to start instantly</div>
          </div>
        </section>
      </div>
    </div>
  )
}

function FeatureCard({ title, desc, Icon }: { title: string; desc: string; Icon: any }) {
  return (
    <motion.div whileHover={{ y: -4, boxShadow: '0 8px 30px rgba(124,58,237,0.08)' }} transition={{ duration: 0.18 }} className="glass p-5 rounded-lg border border-[var(--border)]">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-md bg-[var(--bg-primary)] flex items-center justify-center text-[var(--accent)]"><Icon /></div>
        <div>
          <div className="font-semibold">{title}</div>
          <div className="text-sm text-[var(--text-secondary)]">{desc}</div>
        </div>
      </div>
    </motion.div>
  )
}
