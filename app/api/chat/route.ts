import { NextRequest } from 'next/server'

const BACKEND = process.env.BACKEND_URL || 'http://localhost:8000'
const BACKEND_API_KEY = process.env.BACKEND_API_KEY || ''
const STREAM_TIMEOUT = 60_000

function CorsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: CorsHeaders(),
  })
}

export async function POST(req: Request) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), STREAM_TIMEOUT)

  try {
    const body = await req.arrayBuffer()
    const target = `${BACKEND.replace(/\/$/, '')}/v1/chat/completions`

    const headers: Record<string, string> = {
      'Content-Type': req.headers.get('content-type') || 'application/json',
    }
    if (BACKEND_API_KEY) headers['Authorization'] = `Bearer ${BACKEND_API_KEY}`

    const backendRes = await fetch(target, {
      method: 'POST',
      headers,
      body,
      signal: controller.signal,
    })

    if (!backendRes.ok) {
      const text = await backendRes.text().catch(() => '')
      return new Response(text || 'Upstream error', { status: backendRes.status, headers: { ...CorsHeaders() } })
    }

    const upstreamBody = backendRes.body
    if (!upstreamBody) return new Response('No upstream body', { status: 502, headers: CorsHeaders() })

    const reader = upstreamBody.getReader()

    const stream = new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            controller.enqueue(value)
          }
        } catch (err) {
          controller.error(err)
        } finally {
          controller.close()
        }
      },
      cancel() {
        try { controller.abort() } catch {}
      }
    })

    clearTimeout(timeout)

    const responseHeaders = new Headers({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      ...CorsHeaders(),
    })

    return new Response(stream, { status: 200, headers: responseHeaders })
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return new Response('Upstream timed out or aborted', { status: 504, headers: CorsHeaders() })
    }
    return new Response(String(err?.message || 'Internal proxy error'), { status: 500, headers: CorsHeaders() })
  } finally {
    clearTimeout(timeout)
  }
}
