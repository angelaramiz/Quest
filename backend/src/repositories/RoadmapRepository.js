export class RoadmapRepository {
  /** @param {import('@supabase/supabase-js').SupabaseClient} supabase */
  constructor(supabase) { this.sb = supabase; }

  async getUserRoadmaps(userId) {
    const { data, error } = await this.sb
      .from('roadmaps')
      .select('id, nombre, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  async createRoadmap(userId, { nombre, estructura }) {
    const { data, error } = await this.sb
      .from('roadmaps')
      .insert({ user_id: userId, nombre, estructura })
      .select('id, nombre, estructura')
      .single();
    if (error) throw error;
    return data;
  }

  async getRoadmapWithStructure(userId, id) {
    const { data, error } = await this.sb
      .from('roadmaps')
      .select('id, nombre, estructura')
      .eq('id', id)
      .eq('user_id', userId)
      .single();
    if (error) throw error;
    return data;
  }

  async getProgress(userId, roadmapId) {
    const { data, error } = await this.sb
      .from('roadmap_progress')
      .select('paso_id, completado')
      .eq('roadmap_id', roadmapId)
      .eq('user_id', userId);
    if (error) throw error;
    return data;
  }

  async upsertProgress(userId, { roadmap_id, paso_id, completado }) {
    const { data, error } = await this.sb
      .from('roadmap_progress')
      .upsert({ roadmap_id, paso_id, completado, user_id: userId }, { onConflict: 'roadmap_id,paso_id,user_id' })
      .select('roadmap_id, paso_id, completado')
      .single();
    if (error) throw error;
    return data;
  }

  async updateRoadmap(userId, id, { nombre, estructura }) {
    const patch = {}
    if (typeof nombre === 'string') patch.nombre = nombre
    if (estructura) patch.estructura = estructura
    const { data, error } = await this.sb
      .from('roadmaps')
      .update(patch)
      .eq('id', id)
      .eq('user_id', userId)
      .select('id, nombre, estructura')
      .single()
    if (error) throw error
    return data
  }
}
