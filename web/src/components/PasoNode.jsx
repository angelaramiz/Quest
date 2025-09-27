import React from 'react'

export default function PasoNode({ data }) {
  const paso = data.paso
  const actualizarProgreso = data.actualizarProgreso
  const completado = !!paso.completado
  const bloqueado = !paso.esDesbloqueable && !completado

  return (
    <div className={`min-w-[220px] max-w-[320px] p-3 rounded-lg border shadow-sm ${completado ? 'bg-green-100 border-green-300' : bloqueado ? 'bg-gray-100 border-gray-300' : 'bg-white border-blue-300'}`}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-sm" title={paso.id}>{paso.titulo}</h3>
        {completado && <span title="Completado">✅</span>}
      </div>
      <p className="text-xs text-gray-700 mt-1">{paso.descripcion}</p>
      <div className="mt-2 flex flex-col gap-1">
        {(paso.recursos || []).map((r, i) => (
          <a key={i} href={r.url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline truncate">{r.titulo}</a>
        ))}
      </div>
      <button
        disabled={bloqueado}
        onClick={() => actualizarProgreso(paso.id, !completado)}
        className={`mt-2 w-full text-xs px-2 py-1 rounded ${completado ? 'bg-green-500 text-white' : bloqueado ? 'bg-gray-300 text-gray-600 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
      >
        {completado ? '✓ Completado' : bloqueado ? 'Bloqueado' : 'Marcar como completado'}
      </button>
    </div>
  )
}
