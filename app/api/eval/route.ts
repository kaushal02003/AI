export async function GET() {
  const history = Array.from({ length: 10 }).map((_, i) => ({ run: `r${i+1}`, faithfulness: 0.7 + i*0.01, precision: 0.65 + i*0.01, relevancy: 0.72 + i*0.01 }))
  const latest = { faithfulness: 0.82, relevancy: 0.78, precision: 0.79, recall: 0.75 }
  return new Response(JSON.stringify({ latest, history }), { headers: { 'Content-Type': 'application/json' } })
}
