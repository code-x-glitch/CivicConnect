export const fmtDate = (iso?: string | null) => {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}
export const shortDate = (iso?: string | null) => {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}
export const uid = () => (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `id_${Math.random().toString(36).slice(2,10)}${Date.now().toString(36)}`)
export const refNo = () => {
  const d = new Date()
  const y = d.getFullYear()
  const n = Math.floor(100000 + Math.random() * 900000)
  return `CC-${y}-${n}`
}
export const statusDot = (s: string) => ({ Submitted:'submitted','Under Review':'review','In Progress':'progress',Resolved:'resolved',Rejected:'rejected' } as Record<string,string>)[s] || 'submitted'
