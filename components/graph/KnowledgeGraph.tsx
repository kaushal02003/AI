"use client"
import React, { useCallback, useEffect, useRef, useState } from "react"
import ReactFlow, { MiniMap, Controls, Background, applyNodeChanges, applyEdgeChanges, addEdge } from 'reactflow'
import 'reactflow/dist/style.css'

type Node = { id: string; data: { label: string; type: string }; position: { x: number; y: number } }
type Edge = { id: string; source: string; target: string; label?: string }

export default function KnowledgeGraph() {
  const [nodes, setNodes] = useState<Node[]>([])
  const [edges, setEdges] = useState<Edge[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const res = await fetch('/api/graph')
        const j = await res.json()
        setNodes(j.nodes || [])
        setEdges(j.edges || [])
      } catch (e) {
        console.error(e)
      } finally { setLoading(false) }
    }
    load()
  }, [])

  if (loading) return <div className="p-8">Loading graph…</div>

  return (
    <div className="h-[70vh] rounded-lg border border-[var(--border)] overflow-hidden">
      <ReactFlow nodes={nodes as any} edges={edges as any} fitView>
        <MiniMap />
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  )
}
