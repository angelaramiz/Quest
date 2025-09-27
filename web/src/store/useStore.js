import { create } from 'zustand'
import { api } from '../lib/api'
import { supabase } from '../lib/supabase'

const demoEstructura = {
  pasos: [
    { id: 'sql-basico', titulo: 'SQL Básico', descripcion: 'SELECT, JOINs, agregaciones', recursos: [
      { titulo: 'freeCodeCamp SQL', url: 'https://www.freecodecamp.org/learn/relational-database/' },
      { titulo: 'SQLZoo', url: 'https://sqlzoo.net/' }
    ] },
    { id: 'python-analisis', titulo: 'Python para Análisis de Datos', descripcion: 'pandas, numpy, matplotlib', recursos: [
      { titulo: 'Pandas Docs', url: 'https://pandas.pydata.org/docs/' },
      { titulo: 'Kaggle Python', url: 'https://www.kaggle.com/learn/python' }
    ] },
  ],
  dependencias: [ { paso_origen: 'sql-basico', paso_destino: 'python-analisis' } ]
}

export const useStore = create((set, get) => ({
  user: null,
  roadmaps: [],
  currentRoadmapId: null,
  rutaActual: null,
  realtimeSub: null,
  setCurrentRoadmapId: (id) => set({ currentRoadmapId: id }),

  initAuth: async () => {
    const { data: { session } } = await supabase.auth.getSession()
    set({ user: session?.user ?? null })

    supabase.auth.onAuthStateChange((_event, session) => {
      set({ user: session?.user ?? null })
    })
  },

  signInWithGitHub: async () => {
    await supabase.auth.signInWithOAuth({ provider: 'github' })
  },
  signOut: async () => { await supabase.auth.signOut(); set({ user: null }) },

  listRoadmaps: async () => {
    if (!get().user) return
    const roadmaps = await api.listRoadmaps()
    set({ roadmaps })
    if (roadmaps.length && !get().currentRoadmapId) set({ currentRoadmapId: roadmaps[0].id })
  },

  createDemoRoadmap: async () => {
    const nueva = await api.createRoadmap({ nombre: 'Data Analyst Path', estructura: demoEstructura })
    set({ currentRoadmapId: nueva.id })
    await get().listRoadmaps()
  },

  loadRoadmap: async (id) => {
    const ruta = await api.getRoadmap(id)
    set({ rutaActual: ruta })
    get().subscribeRealtime(id)
  },

  actualizarProgreso: async (paso_id, completado) => {
    const ruta = get().rutaActual
    if (!ruta) return
    await api.updateProgress({ roadmap_id: ruta.id, paso_id, completado })
    // optimista: actualizar estado local rápidamente
    const pasos = (ruta.estructura.pasos || []).map(p => p.id === paso_id ? { ...p, completado } : p)
    // recalcular desbloqueables
    const completadosSet = new Set(pasos.filter(p => p.completado).map(p => p.id))
    const deps = ruta.estructura.dependencias || []
    const pasosConEstado = pasos.map(p => {
      const prereqs = deps.filter(d => d.paso_destino === p.id).map(d => d.paso_origen)
      const desbloqueable = prereqs.every(pr => completadosSet.has(pr))
      return { ...p, esDesbloqueable: desbloqueable || p.completado || prereqs.length === 0 }
    })
    set({ rutaActual: { ...ruta, estructura: { ...ruta.estructura, pasos: pasosConEstado } } })
  },

  subscribeRealtime: (roadmapId) => {
    // unsub anterior
    const current = get().realtimeSub
    if (current) supabase.removeChannel(current)

    const channel = supabase
      .channel(`progress-${roadmapId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'roadmap_progress', filter: `roadmap_id=eq.${roadmapId}` }, payload => {
        const ruta = get().rutaActual
        if (!ruta) return
        const { paso_id, completado } = payload.new ?? payload.old ?? {}
        if (!paso_id) return
        const pasos = (ruta.estructura.pasos || []).map(p => p.id === paso_id ? { ...p, completado } : p)
        const completadosSet = new Set(pasos.filter(p => p.completado).map(p => p.id))
        const deps = ruta.estructura.dependencias || []
        const pasosConEstado = pasos.map(p => {
          const prereqs = deps.filter(d => d.paso_destino === p.id).map(d => d.paso_origen)
          const desbloqueable = prereqs.every(pr => completadosSet.has(pr))
          return { ...p, esDesbloqueable: desbloqueable || p.completado || prereqs.length === 0 }
        })
        set({ rutaActual: { ...ruta, estructura: { ...ruta.estructura, pasos: pasosConEstado } } })
      })
      .subscribe()

    set({ realtimeSub: channel })
  }
}))

// Helpers para manipular estructura en memoria
export function addPaso(struct, paso) {
  const exists = (struct.pasos || []).some(p => p.id === paso.id)
  if (exists) throw new Error('Ya existe un paso con ese id')
  return { ...struct, pasos: [...(struct.pasos || []), { ...paso, recursos: paso.recursos || [] }] }
}
export function updatePaso(struct, pasoId, patch) {
  return { ...struct, pasos: (struct.pasos || []).map(p => p.id === pasoId ? { ...p, ...patch } : p) }
}
export function deletePaso(struct, pasoId) {
  const pasos = (struct.pasos || []).filter(p => p.id !== pasoId)
  const dependencias = (struct.dependencias || []).filter(d => d.paso_origen !== pasoId && d.paso_destino !== pasoId)
  return { ...struct, pasos, dependencias }
}
export function addDependencia(struct, from, to) {
  const dup = (struct.dependencias || []).some(d => d.paso_origen === from && d.paso_destino === to)
  if (dup) return struct
  return { ...struct, dependencias: [...(struct.dependencias || []), { paso_origen: from, paso_destino: to }] }
}
export function deleteDependencia(struct, from, to) {
  return { ...struct, dependencias: (struct.dependencias || []).filter(d => !(d.paso_origen === from && d.paso_destino === to)) }
}
