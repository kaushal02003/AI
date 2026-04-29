"use client"
import React from "react"

export default function MessageBubble({ role, content }: { role: 'user' | 'assistant'; content: string }) {
  if (role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[70%] bg-[var(--bg-elevated)] text-[var(--text-primary)] px-4 py-2 rounded-2xl rounded-tr-none">
          {content}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-[var(--accent)]/80 shadow-sm" />
      <div className="prose prose-invert max-w-[72%] text-[var(--text-primary)]">
        <div dangerouslySetInnerHTML={{ __html: content }} />
      </div>
    </div>
  )
}
