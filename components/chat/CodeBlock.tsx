"use client"
import React from "react"

export default function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  return (
    <pre className="p-3 rounded-md bg-[var(--code-bg)] text-sm overflow-auto"><code>{code}</code></pre>
  )
}
