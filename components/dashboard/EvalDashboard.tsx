"use client"
import React, { useEffect, useState } from "react"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar } from 'recharts'

type EvalResult = {
  faithfulness: number
  relevancy: number
  precision: number
  recall: number
}

export default function EvalDashboard() {
  const [data, setData] = useState<any[]>([])
  const [latest, setLatest] = useState<EvalResult | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const res = await fetch('/api/eval/latest')
        const j = await res.json()
        setLatest(j.latest)
        setData(j.history || [])
      } catch (e) { console.error(e) } finally { setLoading(false) }
    }
    load()
  }, [])

  if (loading) return <div className="p-6">Loading eval…</div>

  return (
    <div className="p-6">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <MetricCard label="Faithfulness" value={latest?.faithfulness ?? 0} />
        <MetricCard label="Relevancy" value={latest?.relevancy ?? 0} />
        <MetricCard label="Context Precision" value={latest?.precision ?? 0} />
        <MetricCard label="Context Recall" value={latest?.recall ?? 0} />
      </div>

      <div className="mb-6 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <XAxis dataKey="run" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="faithfulness" stroke="#7C3AED" />
            <Line type="monotone" dataKey="precision" stroke="#06B6D4" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="border-t pt-4">
        <div className="text-sm text-[var(--text-secondary)]">Recent evaluations</div>
        <table className="w-full mt-3 text-sm">
          <thead>
            <tr className="text-left text-[var(--text-secondary)]"><th>Query</th><th>Faith</th><th>Prec</th><th>Result</th></tr>
          </thead>
          <tbody>
            {data.slice().reverse().map((d, i) => (
              <tr key={i} className="border-t"><td className="py-2">Sample Q{i+1}</td><td>{d.faithfulness?.toFixed(2)}</td><td>{d.precision?.toFixed(2)}</td><td>{d.relevancy?.toFixed(2)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function MetricCard({ label, value }: { label: string; value: number }) {
  const pct = Math.round((value ?? 0) * 100)
  const color = pct >= 80 ? 'text-emerald-400' : pct >= 50 ? 'text-yellow-400' : 'text-rose-400'
  return (
    <div className="p-4 bg-[var(--bg-elevated)] rounded border border-[var(--border)]">
      <div className="text-xs text-[var(--text-secondary)]">{label}</div>
      <div className={`text-2xl font-semibold ${color}`}>{(value ?? 0).toFixed(2)}</div>
      <div className="text-xs text-[var(--text-secondary)]">Delta: ↑0.03</div>
    </div>
  )
}
