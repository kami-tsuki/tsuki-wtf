export async function getSocialLinks(): Promise<any[]> {
  try {
    const base = import.meta.env.VITE_API_URL || ''
    const res = await fetch(`${base}/social`)
    if (!res.ok) return []
    const payload = await res.json()
    return payload.data || []
  } catch (err) {
    console.error('dashboard getSocialLinks', err)
    return []
  }
}
