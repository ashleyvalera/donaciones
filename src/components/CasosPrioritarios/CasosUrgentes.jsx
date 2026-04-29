import { useState, useEffect } from 'react'
import { obtenerCasosUrgentes } from '../../lib/api'

export default function CasosUrgentes() {
  const [casos, setCasos] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarCasos()
  }, [])

  async function cargarCasos() {
    setCargando(true)
    const data = await obtenerCasosUrgentes()
    setCasos(data || [])
    setCargando(false)
  }

  function getNivel(puntaje) {
    if (puntaje >= 15) return { nivel: 'ALTO', color: 'nivel-alto' }
    if (puntaje >= 10) return { nivel: 'MEDIO', color: 'nivel-medio' }
    return { nivel: 'BAJO', color: 'nivel-bajo' }
  }

  return (
    <div className="lista-container">
      {cargando ? (
        <div className="loading">Cargando...</div>
      ) : casos.length === 0 ? (
        <div className="empty">No hay casos pendientes</div>
      ) : (
        <div className="urgentes-list">
          <div className="urgentes-header">
            <p>Casos ordenados por <strong>prioridad</strong> (puntaje más alto = más urgente)</p>
          </div>
          
          {casos.map(caso => {
            const puntaje = caso.prioridades?.[0]?.puntaje || 0
            const { nivel, color } = getNivel(puntaje)
            
            return (
              <div key={caso.id} className={`urgente-card ${color}`}>
                <div className="urgente-header">
                  <span className={`badge ${color}`}>{nivel} PRIORIDAD</span>
                  <span className="puntaje">{puntaje} pts</span>
                </div>
                
                <div className="urgente-content">
                  <p className="urgente-desc">{caso.descripcion}</p>
                  
                  <div className="urgente-meta">
                    <span>📍 {caso.ubicacion}</span>
                  </div>
                  
                  <div className="urgente-tags">
                    {caso.tiene_hijos && <span className="tag">👶 Hijos</span>}
                    {caso.es_adulto_mayor && <span className="tag">👴 Adulto mayor</span>}
                    <span className="tag">Nivel: {caso.nivel_necesidad}</span>
                  </div>
                </div>
                
                <div className="urgente-footer">
                  {caso.usuarios && <span>Por: {caso.usuarios.nombre}</span>}
                  <span>{new Date(caso.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}