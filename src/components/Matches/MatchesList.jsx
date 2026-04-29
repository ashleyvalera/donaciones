import { useState, useEffect } from 'react'
import { listarMatches, actualizarMatch } from '../../lib/api'

export default function MatchesList() {
  const [matches, setMatches] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarMatches()
  }, [])

  async function cargarMatches() {
    setCargando(true)
    const data = await listarMatches()
    setMatches(data || [])
    setCargando(false)
  }

  async function handleAceptar(matchId) {
    await actualizarMatch(matchId, 'aceptado')
    cargarMatches()
  }

  async function handleCompletar(matchId) {
    await actualizarMatch(matchId, 'completado')
    cargarMatches()
  }

  function getEstadoColor(estado) {
    switch (estado) {
      case 'aceptado': return 'estado-aceptado'
      case 'completado': return 'estado-completado'
      default: return 'estado-pendiente'
    }
  }

  return (
    <div className="lista-container">
      {cargando ? (
        <div className="loading">Cargando...</div>
      ) : matches.length === 0 ? (
        <div className="empty">No hay matches aún. Crea donaciones o solicitudes.</div>
      ) : (
        <div className="matches-list">
          {matches.map(match => (
            <div key={match.id} className="match-card">
              <div className="match-header">
                <span className={`badge ${getEstadoColor(match.estado)}`}>
                  {match.estado}
                </span>
                <span className="match-date">
                  {new Date(match.created_at).toLocaleDateString()}
                </span>
              </div>
              
              <div className="match-content">
                <div className="match-donacion">
                  <h4>📦 Donación</h4>
                  <p>{match.donaciones?.titulo}</p>
                  <span className="categoria">{match.donaciones?.categoria}</span>
                </div>
                
                <div className="match-arrow">→</div>
                
                <div className="match-solicitud">
                  <h4>📝 Solicitud</h4>
                  <p>{match.solicitudes?.descripcion}</p>
                  <span className="nivel">Nivel: {match.solicitudes?.nivel_necesidad}</span>
                </div>
              </div>
              
              <div className="match-actions">
                {match.estado === 'pendiente' && (
                  <>
                    <button onClick={() => handleAceptar(match.id)} className="btn-accept">
                      Aceptar
                    </button>
                  </>
                )}
                {match.estado === 'aceptado' && (
                  <button onClick={() => handleCompletar(match.id)} className="btn-complete">
                    Completar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}