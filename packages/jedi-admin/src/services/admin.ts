const base = import.meta.env.VITE_API_URL || ''

export async function fetchSocial(): Promise<any[]> {
  try {
    const res = await fetch(`${base}/social`)
    if (!res.ok) return []
    const payload = await res.json()
    return payload.data || []
  } catch (err) {
    console.error('fetchSocial', err)
    return []
  }
}

export async function createSocial(payload: any) {
  return fetch(`${base}/admin/social`, { method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify(payload) })
}

export async function updateSocial(id: number, payload: any) {
  return fetch(`${base}/admin/social/${id}`, { method: 'PUT', headers: {'content-type':'application/json'}, body: JSON.stringify(payload) })
}

export async function deleteSocial(id: number) {
  return fetch(`${base}/admin/social/${id}`, { method: 'DELETE' })
}
