import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { listarMisSolicitudes, eliminarSolicitud, actualizarSolicitud } from '../../lib/api'

const CATEGORIAS = {
  general: { label: 'General', icon: '📦' },
  salud: { label: 'Salud', icon: '💊' },
  educacion: { label: 'Educación', icon: '📚' },
  alimento: { label: 'Alimento', icon: '🍞' },
  vivienda: { label: 'Vivienda', icon: '🏠' },
  otro: { label: 'Otro', icon: '❓' },
}

const ESTADOS = {
  pendiente: { label: 'Pendiente', color: '#FEF3C7', text: '#92400E' },
  completada: { label: 'Completada', color: '#D1FAE5', text: '#065F46' },
  cancelada: { label: 'Cancelada', color: '#FEE2E2', text: '#991B1B' },
}

const ESTADOS_ENTREGA = {
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  completada: 'Completada',
}

export default function MisSolicitudes({ onVerDetalle, onEditar }) {
  const [solicitudes, setSolicitudes] = useState([])
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [cargando, setCargando] = useState(true)
  const { usuario } = useAuth()

  useEffect(() => {
    if (usuario?.id) cargarMisSolicitudes()
  }, [usuario?.id, filtroEstado])

  async function cargarMisSolicitudes() {
    setCargando(true)
    let data = await listarMisSolicitudes(usuario.id)
    
    if (filtroEstado !== 'todos') {
      data = data.filter(s => s.estado === filtroEstado)
    }
    
    setSolicitudes(data || [])
    setCargando(false)
  }

  async function handleCancelar(id) {
    if (!confirm('¿Estás seguro de cancelar esta solicitud?')) return
    const ok = await eliminarSolicitud(id)
    if (ok) {
      alert('Solicitud cancelada')
      cargarMisSolicitudes()
    } else {
      alert('Error al cancelar')
    }
  }

  async function handleCompletar(id) {
    await actualizarSolicitud(id, { estado: 'completada', estado_entrega: 'completada' })
    alert('Solicitud completada')
    cargarMisSolicitudes()
  }

  async function handleCambiarEntrega(id, estado) {
    await actualizarSolicitud(id, { estado_entrega: estado })
    cargarMisSolicitudes()
  }

  function getPrioridadColor(solicitud) {
    const puntaje = solicitud.prioridades?.[0]?.puntaje || 0
    if (puntaje >= 15) return 'prioridad-alta'
    if (puntaje >= 10) return 'prioridad-media'
    return 'prioridad-baja'
  }

  const stats = {
    total: solicitudes.length,
    pendientes: solicitudes.filter(s => s.estado === 'pendiente').length,
    completadas: solicitudes.filter(s => s.estado === 'completada').length,
  }

  return (
    <div className="lista-container">
      <div className="mis-solicitudes-header">
        <h2>Mis Solicitudes</h2>
        <p className="stats-row">
          <span>Total: {stats.total}</span>
          <span className="stat-pendiente">Pendientes: {stats.pendientes}</span>
          <span className="stat-completada">Completadas: {stats.completadas}</span>
        </p>
      </div>

      <div className="filtros-row">
        <div className="filtro-group">
          <label>Estado:</label>
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
            <option value="todos">Todas</option>
            <option value="pendiente">Pendientes</option>
            <option value="completada">Completadas</option>
            <option value="cancelada">Canceladas</option>
          </select>
        </div>
      </div>

      {cargando ? (
        <div className="loading">Cargando...</div>
      ) : solicitudes.length === 0 ? (
        <div className="empty">No has creado ninguna solicitud todavía.</div>
      ) : (
        <div className="cards-grid">
          {solicitudes.map(solicitud => {
            const cat = CATEGORIAS[solicitud.categoria] || CATEGORIAS.general
            const estado = ESTADOS[solicitud.estado] || ESTADOS.pendiente
            
            return (
              <div key={solicitud.id} className="card">
                <div className="card-header">
                  <span className="categoria-badge">
                    {cat.icon} {cat.label}
                  </span>
                  <span 
                    className="estado-badge"
                    style={{ background: estado.color, color: estado.text }}
                  >
                    {estado.label}
                  </span>
                </div>
                
                <h3>Nivel: {solicitud.nivel_necesidad}/10</h3>
                <span className={`badge ${getPrioridadColor(solicitud)}`}>
                  Puntaje: {solicitud.prioridades?.[0]?.puntaje || 0}
                </span>
                
                <p className="card-desc">{solicitud.descripcion}</p>
                
                <div className="card-meta">
                  <span>📍 {solicitud.ubicacion}</span>
                </div>

                <div className="card-meta">
                  <label>Estado de entrega: </label>
                  <select 
                    value={solicitud.estado_entrega || 'pendiente'}
                    onChange={(e) => handleCambiarEntrega(solicitud.id, e.target.value)}
                    disabled={solicitud.estado !== 'pendiente'}
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="en_proceso">En proceso</option>
                    <option value="completada">Completada</option>
                  </select>
                </div>
                
                <div className="card-footer">
                  <span className="fecha">
                    {new Date(solicitud.created_at).toLocaleDateString('es-CO')}
                  </span>
                </div>

                {solicitud.estado === 'pendiente' && (
                  <div className="card-actions">
                    <button 
                      className="btn-small" 
                      onClick={(e) => { e.stopPropagation(); onVerDetalle?.(solicitud.id) }}
                    >
                      👁️ Ver
                    </button>
                    <button 
                      className="btn-small btn-secondary" 
                      onClick={(e) => { e.stopPropagation(); onEditar?.(solicitud) }}
                    >
                      ✏️ Editar
                    </button>
                    <button 
                      className="btn-small btn-success" 
                      onClick={(e) => { e.stopPropagation(); handleCompletar(solicitud.id) }}
                    >
                      ✓ Completar
                    </button>
                    <button 
                      className="btn-small btn-danger" 
                      onClick={(e) => { e.stopPropagation(); handleCancelar(solicitud.id) }}
                    >
                      ❌ Cancelar
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}