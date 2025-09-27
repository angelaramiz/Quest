import { createClient } from '@supabase/supabase-js';

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'] || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Token requerido' });

    // Validate JWT via Supabase
  const supabaseAdminLess = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
  const { data: { user }, error } = await supabaseAdminLess.auth.getUser(token);
    if (error || !user) return res.status(401).json({ error: 'Token inválido' });

  req.user = user;
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, { auth: { persistSession: false } })
  supabase.auth.setAuth(token)
  req.supabase = supabase

    next();
  } catch (e) {
    console.error(e);
    return res.status(401).json({ error: 'No autorizado' });
  }
};
