
import { supabase } from './supabase'

// =======================
// 👤 USUARIOS
// =======================

export async function obtenerPerfilUsuario(usuarioId) {
  const { data, error } = await supabase
    .from('usuarios')
    .select('*')
    .eq('id', usuarioId)
    .single()
  
  if (error) { console.error('Error al obtener usuario:', error); return null }
  return data
}

export async function crearPerfilUsuario(usuarioId, nombre, email, tipo_usuario) {
  const { data, error } = await supabase
    .from('usuarios')
    .insert([{ id: usuarioId, nombre, email, tipo_usuario }])
    .select()
    .single()
  
  if (error) { console.error('Error al crear usuario:', error); return null }
  return data
}

// =======================
// 📦 DONACIONES
// =======================

export async function listarDonaciones() {
  const { data, error } = await supabase
    .from('donaciones')
    .select('*, usuarios(nombre)')
    .order('created_at', { ascending: false })

  if (error) { console.error('Error:', error); return [] }
  return data
}

export async function listarDonacionesPorCategoria(categoria) {
  let query = supabase.from('donaciones').select('*, usuarios(nombre)').order('created_at', { ascending: false })
  if (categoria && categoria !== 'todos') query = query.eq('categoria', categoria)
  const { data, error } = await query
  if (error) { console.error('Error:', error); return [] }
  return data
}

export async function crearDonacion(donacion) {
  const { data, error } = await supabase.from('donaciones').insert([donacion]).select().single()
  if (error) { console.error('Error:', error); return null }
  return data
}

export async function actualizarDonacion(id, updates) {
  const { data, error } = await supabase.from('donaciones').update(updates).eq('id', id).select().single()
  if (error) { console.error('Error:', error); return null }
  return data
}

export async function eliminarDonacion(id) {
  const { error } = await supabase.from('donaciones').delete().eq('id', id)
  if (error) { console.error('Error:', error); return false }
  return true
}

// =======================
// 📝 SOLICITUDES
// =======================

export async function listarSolicitudes() {
  const { data, error } = await supabase.from('solicitudes').select('*, usuarios(nombre)').order('created_at', { ascending: false })
  if (error) { console.error('Error:', error); return [] }
  return data
}

export async function listarSolicitudesPendientes() {
  const { data, error } = await supabase.from('solicitudes').select('*, usuarios(nombre)').eq('estado', 'pendiente').order('created_at', { ascending: false })
  if (error) { console.error('Error:', error); return [] }
  return data
}

export async function crearSolicitud(solicitud) {
  const { data, error } = await supabase.from('solicitudes').insert([solicitud]).select().single()
  if (error) { console.error('Error:', error); return null }
  return data
}

export async function actualizarSolicitud(id, updates) {
  const { data, error } = await supabase.from('solicitudes').update(updates).eq('id', id).select().single()
  if (error) { console.error('Error:', error); return null }
  return data
}

// =======================
// 🎯 PRIORIDADES
// =======================

export async function obtenerCasosUrgentes() {
  const { data, error } = await supabase.from('solicitudes')
    .select('*, usuarios(nombre), prioridades(puntaje, fecha_calculo)')
    .eq('estado', 'pendiente')
    .order('prioridades.puntaje', { ascending: false })
  if (error) { console.error('Error:', error); return [] }
  return data
}

// =======================
// 🔗 MATCHES
// =======================

export async function listarMatches() {
  const { data, error } = await supabase.from('matches')
    .select('*, donaciones(titulo, categoria, estado), solicitudes(descripcion, nivel_necesidad)')
    .order('created_at', { ascending: false })
  if (error) { console.error('Error:', error); return [] }
  return data
}

export async function actualizarMatch(id, estado) {
  const { data, error } = await supabase.from('matches').update({ estado }).eq('id', id).select().single()
  if (error) { console.error('Error:', error); return null }
  return data
}
