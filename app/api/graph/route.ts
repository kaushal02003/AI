export async function GET() {
  // Return a small mock graph for the UI. In prod, this would proxy to Neo4j.
  const nodes = [
    { id: '1', data: { label: 'auth.middleware', type: 'Module' }, position: { x: 0, y: 0 } },
    { id: '2', data: { label: 'BillingService', type: 'Class' }, position: { x: 200, y: 0 } },
    { id: '3', data: { label: 'process_payment', type: 'Function' }, position: { x: 200, y: 120 } },
  ]
  const edges = [
    { id: 'e1', source: '1', target: '2', label: 'CALLS' },
    { id: 'e2', source: '2', target: '3', label: 'CONTAINS' },
  ]
  return new Response(JSON.stringify({ nodes, edges }), { headers: { 'Content-Type': 'application/json' } })
}
