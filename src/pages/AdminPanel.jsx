import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function AdminPanel() {
  const [solicitudes, setSolicitudes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [filtro, setFiltro] = useState('pendiente')

  useEffect(() => {
    cargarSolicitudes()
  }, [filtro])

  async function cargarSolicitudes() {
    setCargando(true)
    let query = supabase
      .from('solicitudes')
      .select('*, usuarios(nombre, email)')
      .order('created_at', { ascending: false })
    
    if (filtro !== 'all') {
      query = query.eq('estado', filtro)
    }
    
    const { data } = await query.limit(50)
    setSolicitudes(data || [])
    setCargando(false)
  }

  async function aprobar(id) {
    await supabase.from('solicitudes').update({ estado: 'aprobado' }).eq('id', id)
    cargarSolicitudes()
  }

  async function rechazar(id, motivo) {
    await supabase.from('solicitudes').update({ 
      estado: 'rechazado',
      observaciones: motivo 
    }).eq('id', id)
    cargarSolicitudes()
  }

  async function eliminar(id) {
    if (!confirm('¿Estás seguro de eliminar esta solicitud?')) return
    await supabase.from('solicitudes').delete().eq('id', id)
    cargarSolicitudes()
  }

  return (
    <div className="admin-page">
      <div className="admin-container">
        <h1>Panel de Administración</h1>
        
        <div className="admin-tabs">
          {['pendiente', 'aprobado', 'rechazado', 'all'].map(f => (
            <button
              key={f}
              className={`tab ${filtro === f ? 'active' : ''}`}
              onClick={() => setFiltro(f)}
            >
              {f === 'all' ? 'Todas' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div className="admin-stats">
          <div className="stat-card">
            <div className="stat-number">
              {solicitudes.filter(s => s.estado === 'pendiente').length}
            </div>
            <div className="stat-label">Pendientes</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {solicitudes.filter(s => s.estado === 'aprobado').length}
            </div>
            <div className="stat-label">Aprobadas</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {solicitudes.length}
            </div>
            <div className="stat-label">Total</div>
          </div>
        </div>

        <div className="admin-list">
          {cargando ? (
            <div className="loading-text">Cargando...</div>
          ) : solicitudes.length === 0 ? (
            <div className="empty-text">No hay solicitudes</div>
          ) : (
            solicitudes.map(sol => (
              <div key={sol.id} className={`admin-item ${sol.estado}`}>
                <div className="item-header">
                  <span className={`estado-badge ${sol.estado}`}>
                    {sol.estado}
                  </span>
                  <span className="item-date">
                    {new Date(sol.created_at).toLocaleDateString()}
                  </span>
                </div>
                
                <h3>{sol.titulo || sol.descripcion?.substring(0, 40)}</h3>
                <p className="item-desc">{sol.descripcion}</p>
                
                <div className="item-meta">
                  <span>📍 {sol.ubicacion}</span>
                  <span>📧 {sol.usuarios?.email}</span>
                </div>

                <div className="item-actions">
                  {sol.estado === 'pendiente' && (
                    <>
                      <button 
                        className="btn btn-aprobar"
                        onClick={() => aprobar(sol.id)}
                      >
                        ✅ Aprobar
                      </button>
                      <button 
                        className="btn btn-rechazar"
                        onClick={() => rechazar(sol.id, 'No cumple requisitos')}
                      >
                        ❌ Rechazar
                      </button>
                    </>
                  )}
                  <button 
                    className="btn btn-eliminar"
                    onClick={() => eliminar(sol.id)}
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}