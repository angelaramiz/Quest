import { RoadmapRepository } from '../repositories/RoadmapRepository.js';

export const actualizarProgreso = async (req, res) => {
  try {
    const { roadmap_id, paso_id, completado } = req.body ?? {};
    const user = req.user;
    if (!roadmap_id || !paso_id || typeof completado !== 'boolean') {
      return res.status(400).json({ error: 'Parámetros inválidos' });
    }

    const repo = new RoadmapRepository(req.supabase);

    // Verificar estructura y que el paso exista
    const roadmap = await repo.getRoadmapWithStructure(user.id, roadmap_id);
    const pasoExiste = Array.isArray(roadmap?.estructura?.pasos) && roadmap.estructura.pasos.some(p => p.id === paso_id);
    if (!pasoExiste) return res.status(400).json({ error: 'Paso no existe en esta ruta' });

    // Validar dependencias: para marcar completado=true, todos los prereqs deben estar completados
    if (completado) {
      const deps = roadmap.estructura?.dependencias || [];
      const prereqs = deps.filter(d => d.paso_destino === paso_id).map(d => d.paso_origen);
      if (prereqs.length) {
        const progreso = await repo.getProgress(user.id, roadmap_id);
        const completados = new Set(progreso.filter(p => p.completado).map(p => p.paso_id));
        const faltan = prereqs.filter(p => !completados.has(p));
        if (faltan.length) return res.status(409).json({ error: 'Faltan prerequisitos', faltan });
      }
    }

    const data = await repo.upsertProgress(user.id, { roadmap_id, paso_id, completado });
    return res.json(data);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
};
