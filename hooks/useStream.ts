"use client"
import { useCallback, useEffect, useRef, useState } from "react"

type StreamSource = { id?: string; path?: string; score?: number; text?: string; type?: 'vector' | 'graph' }

export default function useStream() {
  const [streamedText, setStreamedText] = useState("")
  const [isStreaming, setIsStreaming] = useState(false)
  const [sources, setSources] = useState<StreamSource[]>([])
  const [error, setError] = useState<Error | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  const start = useCallback(async (url: string, payload: any, timeoutMs = 60000) => {
    try {
      // Abort any previous
      controllerRef.current?.abort()
      const ac = new AbortController()
      controllerRef.current = ac
      setStreamedText("")
      setSources([])
      setError(null)
      setIsStreaming(true)

      const timer = setTimeout(() => ac.abort(), timeoutMs)

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ac.signal,
      })

      if (!res.ok) {
        throw new Error(`Stream request failed: ${res.status} ${res.statusText}`)
      }

      const reader = res.body?.getReader()
      if (!reader) throw new Error("ReadableStream not supported by response")

      const decoder = new TextDecoder()
      let buffer = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        // SSE-style: split on double newlines
        const parts = buffer.split('\n\n')
        buffer = parts.pop() || ''

        for (const part of parts) {
          // each part may contain multiple lines starting with 'data: '
          const lines = part.split('\n').map((l) => l.replace(/^data: ?/, '')).filter(Boolean)
          for (const line of lines) {
            // Try parse JSON payloads, otherwise append raw
            try {
              const obj = JSON.parse(line)
              if (obj.token) {
                setStreamedText((s) => s + String(obj.token))
              }
              if (obj.source) {
                setSources((s) => [...s, obj.source])
              }
              if (obj.done) {
                // marker for completion
              }
            } catch {
              // fallback: append as plain text
              setStreamedText((s) => s + line)
            }
          }
        }
      }

      // flush leftover buffer
      if (buffer) {
        // attempt JSON parse
        const trimmed = buffer.trim()
        if (trimmed) {
          try {
            const obj = JSON.parse(trimmed)
            if (obj.token) setStreamedText((s) => s + String(obj.token))
            if (obj.source) setSources((s) => [...s, obj.source])
          } catch {
            setStreamedText((s) => s + trimmed)
          }
        }
      }

      clearTimeout(timer)
      setIsStreaming(false)
      controllerRef.current = null
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setError(new Error('Stream aborted'))
      } else {
        setError(err)
      }
      setIsStreaming(false)
      controllerRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      controllerRef.current?.abort()
      controllerRef.current = null
    }
  }, [])

  const abort = useCallback(() => {
    controllerRef.current?.abort()
    controllerRef.current = null
    setIsStreaming(false)
  }, [])

  return { streamedText, isStreaming, sources, error, start, abort }
}
