import React, { useEffect, useState } from 'react'
import { getSocialLinks } from '../../services/api'

export default function Home(){
  const [links, setLinks] = useState<any[]>([])

  useEffect(() => {
    let mounted = true
    getSocialLinks().then((d) => { if (mounted) setLinks(d || []) })
    return () => { mounted = false }
  }, [])

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Jedi Dashboard</h1>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.id}><a href={l.url} className="text-blue-600">{l.username}</a></li>
        ))}
      </ul>
    </div>
  )
}
