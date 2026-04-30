import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { obtenerSolicitudPorId, actualizarSolicitud, eliminarSolicitud, listarMatchesPorSolicitud } from '../../lib/api'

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
  pendiente: { label: 'Pendiente', color: '#FEF3C7' },
  en_proceso: { label: 'En proceso', color: '#DBEAFE' },
  completada: { label: 'Completada', color: '#D1FAE5' },
}

const ESTADOS_MATCH = {
  pendiente: { label: 'Pendiente', color: '#FEF3C7' },
  aceptado: { label: 'Aceptado', color: '#D1FAE5' },
  completado: { label: 'Completado', color: '#D1FAE5' },
  cancelado: { label: 'Cancelado', color: '#FEE2E2' },
}

export default function SolicitudDetail({ solicitudId, onVolver, onEditar }) {
  const [solicitud, setSolicitud] = useState(null)
  const [matches, setMatches] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false)
  const { usuario } = useAuth()

  const isOwner = solicitud?.usuario_id === usuario?.id

  useEffect(() => {
    if (solicitudId) cargarDatos()
  }, [solicitudId])

  async function cargarDatos() {
    setCargando(true)
    const datos = await obtenerSolicitudPorId(solicitudId)
    const matchesData = await listarMatchesPorSolicitud(solicitudId)
    setSolicitud(datos)
    setMatches(matchesData || [])
    setCargando(false)
  }

  async function handleCancelar() {
    if (!confirm('¿Estás seguro de cancelar esta solicitud?')) return
    const ok = await eliminarSolicitud(solicitudId)
    if (ok) {
      alert('Solicitud cancelada')
      onVolver?.()
    } else {
      alert('Error al cancelar')
    }
  }

  async function handleCompletar() {
    await actualizarSolicitud(solicitudId, { estado: 'completada', estado_entrega: 'completada' })
    alert('Solicitud marcada como completada')
    cargarDatos()
  }

  async function handleCambiarEstadoEntrega(estado) {
    await actualizarSolicitud(solicitudId, { estado_entrega: estado })
    cargarDatos()
  }

  if (cargando) return <div className="loading">Cargando...</div>
  if (!solicitud) return <div className="empty">Solicitud no encontrada</div>

  const cat = CATEGORIAS[solicitud.categoria] || CATEGORIAS.general
  const estado = ESTADOS[solicitud.estado] || ESTADOS.pendiente
  const estadoEntrega = ESTADOS_ENTREGA[solicitud.estado_entrega] || ESTADOS_ENTREGA.pendiente

  return (
    <div className="detail-container">
      <button className="btn-volver" onClick={onVolver}>← Volver</button>

      <div className="detail-header">
        <div className="detail-title-row">
          <span className="categoria-badge">{cat.icon} {cat.label}</span>
          <span className="estado-badge" style={{ background: estado.color, color: estado.text }}>
            {estado.label}
          </span>
        </div>
        <h2>Nivel de necesidad: {solicitud.nivel_necesidad}/10</h2>
      </div>

      <div className="detail-section">
        <h3>Descripción</h3>
        <p className="descripcion-texto">{solicitud.descripcion}</p>
      </div>

      <div className="detail-grid">
        <div className="detail-item">
          <label>📍 Ubicación</label>
          <p>{solicitud.ubicacion}</p>
        </div>
        
        {solicitud.lugar_encuentro && (
          <div className="detail-item">
            <label>📍 Lugar de encuentro</label>
            <p>{solicitud.lugar_encuentro}</p>
          </div>
        )}

        <div className="detail-item">
          <label>📅 Fecha limite</label>
          <p>{solicitud.fecha_limite 
            ? new Date(solicitud.fecha_limite).toLocaleDateString('es-CO')
            : 'Sin fecha límite'}</p>
        </div>

        <div className="detail-item">
          <label>⭐ Puntaje de prioridad</label>
          <p className="puntaje">{solicitud.prioridades?.[0]?.puntaje || 0}</p>
        </div>

        <div className="detail-item">
          <label>Estado de entrega</label>
          <div className="estados-row">
            {Object.entries(ESTADOS_ENTREGA).map(([key, val]) => (
              <button
                key={key}
                className={`estado-btn ${solicitud.estado_entrega === key ? 'active' : ''}`}
                style={{ background: val.color }}
                onClick={() => isOwner && handleCambiarEstadoEntrega(key)}
                disabled={!isOwner}
              >
                {val.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="detail-section">
        <h3>Etiquetas</h3>
        <div className="tags-row">
          {solicitud.tiene_hijos && <span className="tag">👶 Tiene hijos</span>}
          {solicitud.es_adulto_mayor && <span className="tag">👴 Adulto mayor</span>}
        </div>
      </div>

      {solicitud.usuarios && (
        <div className="detail-section">
          <h3>Solicitado por</h3>
          <p>{solicitud.usuarios.nombre}</p>
        </div>
      )}

      <div className="detail-section">
        <h3>Historial de Matches ({matches.length})</h3>
        {matches.length === 0 ? (
          <p className="empty">No hay matches para esta solicitud</p>
        ) : (
          <div className="matches-list">
            {matches.map(match => (
              <div key={match.id} className="match-card">
                <div className="match-header">
                  <span className="donacion-titulo">
                    {match.donaciones?.titulo || 'Donación'}
                  </span>
                  <span 
                    className="match-estado"
                    style={{ background: ESTADOS_MATCH[match.estado]?.color || '#EEE' }}
                  >
                    {ESTADOS_MATCH[match.estado]?.label || match.estado}
                  </span>
                </div>
                <p>Categoría: {match.donaciones?.categoria}</p>
                {match.lugar_acordado && <p>Lugar: {match.lugar_acordado}</p>}
                {match.fecha_entrega && (
                  <p>Fecha entrega: {new Date(match.fecha_entrega).toLocaleDateString('es-CO')}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="detail-actions">
        {isOwner && solicitud.estado === 'pendiente' && (
          <>
            <button className="btn-secondary" onClick={() => onEditar?.(solicitud)}>
              ✏️ Editar
            </button>
            <button className="btn-danger" onClick={handleCancelar}>
              ❌ Cancelar solicitud
            </button>
          </>
        )}
        {isOwner && solicitud.estado === 'pendiente' && (
          <button className="btn-success" onClick={handleCompletar}>
            ✓ Marcar como completada
          </button>
        )}
      </div>
    </div>
  )
}