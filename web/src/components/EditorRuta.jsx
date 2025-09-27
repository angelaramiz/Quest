import React, { useMemo, useState } from 'react'
import ReactFlow, { Background, Controls, MiniMap, addEdge } from 'reactflow'
import 'reactflow/dist/style.css'
import { useStore } from '../store/useStore'
import PasoNode from './PasoNode'
import { api } from '../lib/api'
import { addDependencia, addPaso, deleteDependencia, deletePaso, updatePaso } from '../store/useStore'

const nodeTypes = { paso: PasoNode }

export default function EditorRuta() {
  const { rutaActual, actualizarProgreso, setCurrentRoadmapId } = useStore()
  const [localStruct, setLocalStruct] = useState(null)
  const [dirty, setDirty] = useState(false)

  const baseStruct = localStruct || rutaActual?.estructura
  const { nodes, edges } = useMemo(() => {
    if (!rutaActual || !baseStruct) return { nodes: [], edges: [] }
    const pasos = baseStruct.pasos || []
    const deps = baseStruct.dependencias || []

    const nodes = pasos.map((p, idx) => ({
      id: p.id,
      type: 'paso',
      position: { x: (idx % 4) * 300, y: Math.floor(idx / 4) * 220 },
      data: { paso: p, actualizarProgreso }
    }))

    const edges = deps.map(d => ({ id: `e-${d.paso_origen}-${d.paso_destino}`.toLowerCase(), source: d.paso_origen, target: d.paso_destino, animated: false }))

    return { nodes, edges }
  }, [rutaActual, baseStruct, actualizarProgreso])

  const onConnect = (params) => {
    if (!rutaActual) return
    const next = addDependencia(baseStruct, params.source, params.target)
    setLocalStruct(next); setDirty(true)
  }

  const onAddPaso = () => {
    const id = prompt('ID del paso (slug)')
    const titulo = prompt('Título del paso')
    if (!id || !titulo) return
    try {
      const next = addPaso(baseStruct, { id, titulo, descripcion: '', recursos: [] })
      setLocalStruct(next); setDirty(true)
    } catch (e) { alert(e.message) }
  }

  const onEditPaso = (id) => {
    const titulo = prompt('Nuevo título')
    if (!titulo) return
    const next = updatePaso(baseStruct, id, { titulo })
    setLocalStruct(next); setDirty(true)
  }

  const onDeletePaso = (id) => {
    if (!confirm('¿Eliminar paso y sus dependencias?')) return
    const next = deletePaso(baseStruct, id)
    setLocalStruct(next); setDirty(true)
  }

  const onDeleteEdge = (edge) => {
    const next = deleteDependencia(baseStruct, edge.source, edge.target)
    setLocalStruct(next); setDirty(true)
  }

  const onSave = async () => {
    try {
      await api.updateRoadmap(rutaActual.id, { estructura: baseStruct })
      // refrescar desde backend para recomputar esDesbloqueable según progreso
      const updated = await api.getRoadmap(rutaActual.id)
      // sincronizar tienda
      setLocalStruct(null); setDirty(false)
      // fuerza reload usando setCurrentRoadmapId
      setCurrentRoadmapId(updated.id)
      alert('Guardado')
    } catch (e) {
      console.error(e); alert('Error guardando')
    }
  }

  if (!rutaActual) return (
    <div className="h-full flex items-center justify-center text-gray-600">Selecciona o crea una ruta para empezar</div>
  )

  return (
    <div className="h-full">
      <div className="p-2 flex gap-2 border-b bg-white">
        <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded" onClick={onAddPaso}>Añadir paso</button>
        <button className="px-3 py-1 text-sm border rounded disabled:opacity-50" onClick={onSave} disabled={!dirty}>Guardar cambios</button>
        <span className="text-sm text-gray-500">{dirty ? 'Cambios sin guardar' : ''}</span>
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        onConnect={onConnect}
        onEdgesDelete={eds => eds.forEach(onDeleteEdge)}
        onNodeDoubleClick={(_, node) => onEditPaso(node.id)}
        onNodesDelete={nds => nds.forEach(n => onDeletePaso(n.id))}
      >
        <Background />
        <MiniMap />
        <Controls />
      </ReactFlow>
    </div>
  )
}
