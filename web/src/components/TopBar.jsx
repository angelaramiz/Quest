import React from 'react'
import { useStore } from '../store/useStore'

export default function TopBar() {
  const { user, signInWithGitHub, signOut, roadmaps, currentRoadmapId, setCurrentRoadmapId, createDemoRoadmap, listRoadmaps, loadRoadmap } = useStore()

  return (
    <div className="h-12 border-b bg-white px-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="font-semibold">Roadmaps</span>
        <button onClick={listRoadmaps} className="text-sm text-gray-600 underline">Recargar</button>
        <button onClick={createDemoRoadmap} className="text-sm bg-blue-600 text-white px-2 py-1 rounded">Crear demo</button>
        <select
          className="text-sm border rounded px-2 py-1"
          value={currentRoadmapId ?? ''}
          onChange={e => setCurrentRoadmapId(Number(e.target.value))}
        >
          <option value="">Selecciona una ruta</option>
          {roadmaps.map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}
        </select>
        <span className="text-xs text-gray-500">Doble clic: editar paso · Supr/Delete: eliminar paso · Conecta nodos para dependencias</span>
      </div>

      <div>
        {!user ? (
          <button onClick={signInWithGitHub} className="text-sm bg-gray-900 text-white px-3 py-1 rounded">Entrar con GitHub</button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">{user.email || user.user_metadata?.name}</span>
            <button onClick={signOut} className="text-sm border px-2 py-1 rounded">Salir</button>
          </div>
        )}
      </div>
    </div>
  )
}
