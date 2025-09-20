import React, { useEffect, useState } from 'react'
import { fetchSocial, createSocial, updateSocial, deleteSocial } from '../../services/admin'

export default function Home() {
  const [links, setLinks] = useState<any[]>([])

  useEffect(() => {
    let mounted = true
    fetchSocial().then((rows) => { if (mounted) setLinks(rows) })
    return () => { mounted = false }
  }, [])

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Jedi Admin</h1>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.id} className="flex items-center justify-between">
            <div>
              <a href={l.url} target="_blank" rel="noreferrer" className="text-blue-600">
                {l.fa_icon ? (<i className={l.fa_icon + ' mr-2'} />) : null}
                {l.username}
              </a>
            </div>
            <div className="space-x-2">
              <button className="px-2 py-1 bg-yellow-300 rounded">Edit</button>
              <button className="px-2 py-1 bg-red-500 text-white rounded">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
