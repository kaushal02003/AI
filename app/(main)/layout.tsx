"use client"
import React, { useState, useEffect } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Inter, JetBrains_Mono } from "next/font/google"
import {
  MessageSquare,
  GitBranch,
  BarChart2,
  Settings2,
  ChevronsLeft,
  Menu,
} from "lucide-react"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" })
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" })

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [title, setTitle] = useState("New session")

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        // emit global event for CommandPalette (later)
        window.dispatchEvent(new CustomEvent("open:command-palette"))
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <div className={`${inter.variable} ${jetbrains.variable} bg-[var(--bg-primary)] text-[var(--text-primary)]`}>
      <div className="min-h-screen flex">
        <motion.aside
          initial={false}
          animate={{ width: collapsed ? 64 : 240 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="flex flex-col bg-[var(--bg-surface)] border-r border-[var(--border)]"
          style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.02)' }}
        >
          <div className="flex items-center justify-between h-14 px-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-gradient-to-br from-[var(--accent)] to-indigo-600 flex items-center justify-center text-black font-bold">CC</div>
              {!collapsed && <span className="font-semibold">CodeCopilot</span>}
            </div>
            <button
              aria-label="Toggle sidebar"
              className="p-1 rounded-md hover:bg-white/3"
              onClick={() => setCollapsed((s) => !s)}
            >
              <Menu size={18} />
            </button>
          </div>

          <nav className="mt-4 flex-1">
            <SidebarItem href="/chat" icon={MessageSquare} label="Chat" collapsed={collapsed} />
            <SidebarItem href="/explore" icon={GitBranch} label="Explore" collapsed={collapsed} />
            <SidebarItem href="/dashboard" icon={BarChart2} label="Dashboard" collapsed={collapsed} />
            <SidebarItem href="/settings" icon={Settings2} label="Settings" collapsed={collapsed} />
          </nav>

          <div className="px-3 py-3">
            <button className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-[var(--bg-elevated)] hover:scale-[0.995] transition-transform">New Session</button>
          </div>
        </motion.aside>

        <div className="flex-1 flex flex-col">
          <header className="h-16 px-6 flex items-center justify-between border-b border-[var(--border)] bg-transparent">
            <div className="flex items-center gap-4">
              <div>
                <h2
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => setTitle(e.currentTarget.textContent || "New session")}
                  className="text-lg font-semibold outline-none"
                  aria-label="Session title"
                >
                  {title}
                </h2>
                <div className="text-sm text-[var(--text-secondary)]">Keyboard: <span className="ml-1 font-medium">⌘K</span></div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-3 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-secondary)]">Model: <span className="ml-2 font-medium text-[var(--text-primary)]">llama-3-8b-ft</span></div>
              <button className="p-2 rounded-md hover:bg-white/3" aria-label="Open settings"><ChevronsLeft size={18} /></button>
            </div>
          </header>

          <main className="p-6 overflow-auto">{children}</main>
        </div>
      </div>
    </div>
  )
}

function SidebarItem({ href, icon: Icon, label, collapsed }: { href: string; icon: (props: any) => JSX.Element; label: string; collapsed: boolean }) {
  return (
    <Link href={href} className="block">
      <a className={`flex items-center gap-3 px-3 py-2 mx-2 my-1 rounded-md hover:bg-[var(--bg-elevated)] relative` }>
        <span className="p-2 rounded-md bg-transparent"><Icon size={18} /></span>
        {!collapsed && <span className="font-medium">{label}</span>}
      </a>
    </Link>
  )
}
