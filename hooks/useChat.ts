"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import useStream from "./useStream"

export type Message = { id: string; role: 'user' | 'assistant'; content: string }

function uid(prefix = '') { return `${prefix}${Math.random().toString(36).slice(2,9)}` }

export default function useChat() {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const raw = localStorage.getItem('cc.session')
      return raw ? (JSON.parse(raw) as Message[]) : []
    } catch {
      return []
    }
  })
  const [isLoading, setIsLoading] = useState(false)
  const assistantRef = useRef<string | null>(null)

  const { streamedText, isStreaming, sources, error, start, abort } = useStream()

  useEffect(() => {
    try { localStorage.setItem('cc.session', JSON.stringify(messages)) } catch {}
  }, [messages])

  // Update assistant message content as tokens stream in
  useEffect(() => {
    if (!assistantRef.current) return
    const id = assistantRef.current
    setMessages((prev) => prev.map((m) => m.id === id ? { ...m, content: streamedText } : m))
  }, [streamedText])

  // When streaming finishes, clear assistantRef
  useEffect(() => {
    if (!isStreaming) {
      assistantRef.current = null
      setIsLoading(false)
      // TODO: attach sources metadata to last assistant message if desired
    }
  }, [isStreaming])

  const sendMessage = useCallback((text: string) => {
    const userMsg: Message = { id: uid('u_'), role: 'user', content: text }
    setMessages((m) => [...m, userMsg])
    setIsLoading(true)

    const assistantId = uid('a_')
    assistantRef.current = assistantId
    const assistantMsg: Message = { id: assistantId, role: 'assistant', content: '' }
    setMessages((m) => [...m, assistantMsg])

    // Start streaming from proxy API route
    start('/api/chat', { input: text }).catch((e) => {
      console.error('Stream start failed', e)
      setIsLoading(false)
    })
  }, [start])

  const clearSession = useCallback(() => { setMessages([]); localStorage.removeItem('cc.session') }, [])

  return { messages, sendMessage, clearSession, isLoading: isLoading || isStreaming, sources, error }
}
