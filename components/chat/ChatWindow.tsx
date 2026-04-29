"use client"
import React, { useEffect, useRef, useState } from "react"
import MessageBubble from "./MessageBubble"
import ThinkingIndicator from "./ThinkingIndicator"
import SourcesPanel from "./SourcesPanel"
import useChat from "../../hooks/useChat"
import { ArrowRight } from "lucide-react"

export default function ChatWindow() {
  const { messages, sendMessage, isLoading, clearSession } = useChat()
  const [input, setInput] = useState("")
  const [showSources, setShowSources] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault()
        if (input.trim()) {
          sendMessage(input.trim())
          setInput("")
        }
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [input, sendMessage])

  return (
    <div className="grid grid-cols-3 gap-6 h-[70vh]">
      <div className="col-span-2 flex flex-col bg-[var(--bg-primary)] rounded-lg border border-[var(--border)] overflow-hidden">
        <div className="flex-1 p-4 overflow-auto space-y-4">
          {messages.map((m) => (
            <MessageBubble key={m.id} role={m.role} content={m.content} />
          ))}

          {isLoading && (
            <div className="mt-2">
              <ThinkingIndicator />
            </div>
          )}
        </div>

        <div className="px-4 py-3 border-t border-[var(--border)] bg-[var(--bg-elevated)]">
          <div className="flex items-end gap-3">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={1}
              placeholder="Ask about your codebase... @file to reference a module"
              className="flex-1 resize-none bg-transparent outline-none placeholder:text-[var(--text-secondary)] max-h-36"
            />
            <button
              aria-label="Send"
              onClick={() => { if (input.trim()) { sendMessage(input.trim()); setInput("") } }}
              className={`p-2 rounded-full bg-[var(--accent)] text-black disabled:opacity-50`}
              disabled={!input.trim()}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>

      <div className={`col-span-1 relative`}> 
        <SourcesPanel open={showSources} onClose={() => setShowSources(false)} />
      </div>
    </div>
  )
}
