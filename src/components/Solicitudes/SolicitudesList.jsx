import { useState, useEffect } from 'react'
import { listarSolicitudes, listarSolicitudesPendientes } from '../../lib/api'

export default function SolicitudesList() {
  const [solicitudes, setSolicitudes] = useState([])
  const [filtro, setFiltro] = useState('todos')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarSolicitudes()
  }, [filtro])

  async function cargarSolicitudes() {
    setCargando(true)
    const data = filtro === 'pendientes' 
      ? await listarSolicitudesPendientes()
      : await listarSolicitudes()
    setSolicitudes(data || [])
    setCargando(false)
  }

  function getPrioridadColor(solicitud) {
    const puntaje = solicitud.prioridades?.[0]?.puntaje || 0
    if (puntaje >= 15) return 'prioridad-alta'
    if (puntaje >= 10) return 'prioridad-media'
    return 'prioridad-baja'
  }

  return (
    <div className="lista-container">
      <div className="filtros">
        <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="todos">Todas las solicitudes</option>
          <option value="pendientes">Solo pendientes</option>
        </select>
      </div>

      {cargando ? (
        <div className="loading">Cargando...</div>
      ) : solicitudes.length === 0 ? (
        <div className="empty">No hay solicitudes</div>
      ) : (
        <div className="cards-grid">
          {solicitudes.map(solicitud => (
            <div key={solicitud.id} className="card">
              <div className="card-header">
                <h3>Nivel de necesidad: {solicitud.nivel_necesidad}</h3>
                <span className={`badge ${getPrioridadColor(solicitud)}`}>
                  Puntaje: {solicitud.prioridades?.[0]?.puntaje || 0}
                </span>
              </div>
              <p className="card-desc">{solicitud.descripcion}</p>
              <div className="card-meta">
                <span className="ubicacion">{solicitud.ubicacion}</span>
              </div>
              <div className="card-badges">
                {solicitud.tiene_hijos && <span className="tag">Tiene hijos</span>}
                {solicitud.es_adulto_mayor && <span className="tag">Adulto mayor</span>}
              </div>
              {solicitud.usuarios && (
                <div className="card-author">
                  Por: {solicitud.usuarios.nombre}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}