import React, { useEffect, useState, useRef } from 'react'
import { getSocialLinks } from '../../services/api'
import { createGalaxyEngine } from '../../../../shared/src/engines/galaxyEngine'

export default function Home() {
  const [links, setLinks] = useState([])
  const backgroundRef = useRef<HTMLDivElement | null>(null)
  const engineRef = useRef<any | null>(null)

  useEffect(() => {
    let mounted = true
    getSocialLinks().then((data) => {
      if (mounted) setLinks(data || [])
    })
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (!backgroundRef.current) return
    const engine = createGalaxyEngine()
    engineRef.current = engine.mount(backgroundRef.current)
    return () => { engineRef.current?.dispose?.() }
  }, [])

  return (
    <main className="relative min-h-screen w-full">
      {/* full-viewport fixed background for the galaxy engine */}
      <div ref={backgroundRef} className="fixed inset-0 z-0 pointer-events-none" />

      {/* content overlays the background */}
      <div className="relative z-10 p-6 min-h-screen overflow-hidden">
        <div className="backdrop-blur-sm bg-black/30 p-6 rounded-lg max-w-3xl mx-auto mt-12">
          <h1 className="text-2xl font-bold mb-4">Welcome to Jedi Main</h1>
          <ul className="space-y-2">
        {links.map((l: any) => (
          <li key={l.id}>
            <a href={l.url} target="_blank" rel="noreferrer" className="text-blue-600">
              {l.fa_icon ? (<i className={l.fa_icon + ' mr-2'} />) : null}
              {l.username}
            </a>
          </li>
          ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
