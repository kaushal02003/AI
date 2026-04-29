# Frontend — CodeCopilot

Quickstart:

1. Install dependencies

```bash
npm install
npm run dev
```

Environment variables: see `.env.example`.

Architecture (Mermaid):

```mermaid
graph LR
  Browser --> NextJS[Next.js App]
  NextJS --> APIProxy[/api/chat]
  APIProxy --> FastAPI[FastAPI (backend)]
  FastAPI --> Ray[vLLM (Ray Serve)]
  FastAPI --> Qdrant
  FastAPI --> Neo4j
```

Design decisions:
- App Router (Next.js 14) for nested layouts and streaming.
- Framer Motion for micro-interactions.
- Shiki for code syntax parity with VS Code.
