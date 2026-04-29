import { useState, useEffect } from 'react'
import { listarDonaciones, listarDonacionesPorCategoria } from '../../lib/api'

export default function DonacionesList() {
  const [donaciones, setDonaciones] = useState([])
  const [categoria, setCategoria] = useState('todos')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarDonaciones()
  }, [categoria])

  async function cargarDonaciones() {
    setCargando(true)
    const data = await listarDonacionesPorCategoria(categoria)
    setDonaciones(data || [])
    setCargando(false)
  }

  function getEstadoColor(estado) {
    switch (estado) {
      case 'disponible': return 'estado-disponible'
      case 'asignado': return 'estado-asignado'
      case 'entregado': return 'estado-entregado'
      default: return 'estado-pendiente'
    }
  }

  return (
    <div className="lista-container">
      <div className="filtros">
        <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          <option value="todos">Todas las categorías</option>
          <option value="alimentos">Alimentos</option>
          <option value="dinero">Dinero</option>
          <option value="bienes">Bienes</option>
        </select>
      </div>

      {cargando ? (
        <div className="loading">Cargando...</div>
      ) : donaciones.length === 0 ? (
        <div className="empty">No hay donaciones disponibles</div>
      ) : (
        <div className="cards-grid">
          {donaciones.map(donacion => (
            <div key={donacion.id} className="card">
              <div className="card-header">
                <h3>{donacion.titulo}</h3>
                <span className={`badge ${getEstadoColor(donacion.estado)}`}>
                  {donacion.estado}
                </span>
              </div>
              <p className="card-desc">{donacion.descripcion}</p>
              <div className="card-meta">
                <span className="categoria">{donacion.categoria}</span>
                <span className="cantidad">Cantidad: {donacion.cantidad}</span>
              </div>
              {donacion.usuarios && (
                <div className="card-author">
                  Por: {donacion.usuarios.nombre}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}