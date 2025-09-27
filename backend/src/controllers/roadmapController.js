import { RoadmapRepository } from '../repositories/RoadmapRepository.js';

export const listarRutas = async (req, res) => {
  try {
    const repo = new RoadmapRepository(req.supabase);
    const roadmaps = await repo.getUserRoadmaps(req.user.id);
    res.json(roadmaps);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const crearRuta = async (req, res) => {
  try {
    const { nombre, estructura } = req.body ?? {};
    if (!nombre || !estructura) return res.status(400).json({ error: 'nombre y estructura son requeridos' });

    const repo = new RoadmapRepository(req.supabase);
    const nueva = await repo.createRoadmap(req.user.id, { nombre, estructura });
    res.status(201).json(nueva);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const obtenerRutaCompleta = async (req, res) => {
  try {
    const { id } = req.params;
    const repo = new RoadmapRepository(req.supabase);
    const ruta = await repo.getRoadmapWithStructure(req.user.id, id);

    const progreso = await repo.getProgress(req.user.id, ruta.id);

    const pasosConProgreso = (ruta.estructura.pasos || []).map(paso => {
      const pasoProgreso = progreso.find(p => p.paso_id === paso.id);
      return { ...paso, completado: !!(pasoProgreso?.completado) };
    });

    // calcular esDesbloqueable según dependencias y progreso
    const deps = ruta.estructura.dependencias || [];
    const completadosSet = new Set(progreso.filter(p => p.completado).map(p => p.paso_id));
    const pasosMap = new Map(pasosConProgreso.map(p => [p.id, p]));

    for (const p of pasosConProgreso) {
      const prereqs = deps.filter(d => d.paso_destino === p.id).map(d => d.paso_origen);
      const desbloqueable = prereqs.every(pr => completadosSet.has(pr));
      p.esDesbloqueable = desbloqueable || p.completado || prereqs.length === 0;
      pasosMap.set(p.id, p);
    }

    ruta.estructura.pasos = pasosConProgreso;
    res.json(ruta);
  } catch (e) {
    if (e.code === 'PGRST116') return res.status(404).json({ error: 'Ruta no encontrada' });
    res.status(500).json({ error: e.message });
  }
};

export const actualizarRuta = async (req, res) => {
  try {
    const { id } = req.params
    const { nombre, estructura } = req.body ?? {}
    const repo = new RoadmapRepository(req.supabase)
    const updated = await repo.updateRoadmap(req.user.id, id, { nombre, estructura })
    res.json(updated)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
}
