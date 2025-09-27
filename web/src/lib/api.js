import { supabase } from './supabase'

const API_BASE = import.meta.env.VITE_API_BASE

async function authHeader() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) throw new Error('Sin sesión')
  return { Authorization: `Bearer ${session.access_token}` }
}

export const api = {
  async listRoadmaps() {
    const headers = await authHeader()
    const res = await fetch(`${API_BASE}/api/roadmaps`, { headers })
    if (!res.ok) throw new Error('Error listando rutas')
    return res.json()
  },
  async createRoadmap(payload) {
    const headers = { 'Content-Type': 'application/json', ...(await authHeader()) }
    const res = await fetch(`${API_BASE}/api/roadmaps`, { method: 'POST', headers, body: JSON.stringify(payload) })
    if (!res.ok) throw new Error('Error creando ruta')
    return res.json()
  },
  async getRoadmap(id) {
    const headers = await authHeader()
    const res = await fetch(`${API_BASE}/api/roadmaps/${id}`, { headers })
    if (!res.ok) throw new Error('Error obteniendo ruta')
    return res.json()
  },
  async updateRoadmap(id, payload) {
    const headers = { 'Content-Type': 'application/json', ...(await authHeader()) }
    const res = await fetch(`${API_BASE}/api/roadmaps/${id}`, { method: 'PATCH', headers, body: JSON.stringify(payload) })
    if (!res.ok) throw new Error('Error actualizando ruta')
    return res.json()
  },
  async updateProgress({ roadmap_id, paso_id, completado }) {
    const headers = { 'Content-Type': 'application/json', ...(await authHeader()) }
    const res = await fetch(`${API_BASE}/api/progress`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ roadmap_id, paso_id, completado })
    })
    if (!res.ok) throw new Error('Error actualizando progreso')
    return res.json()
  }
}
