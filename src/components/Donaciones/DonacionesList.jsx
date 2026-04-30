import { useState, useEffect } from 'react'
import { listarDonaciones, listarDonacionesPorCategoria } from '../../lib/api'

const CATEGORIAS = [
  { id: 'todos', label: 'Todas', icon: '📋' },
  { id: 'alimentos', label: 'Alimentos', icon: '🍞' },
  { id: 'dinero', label: 'Dinero', icon: '💰' },
  { id: 'bienes', label: 'Bienes', icon: '📦' },
  { id: 'medicamentos', label: 'Medicamentos', icon: '💊' },
  { id: 'ropa', label: 'Ropa', icon: '👕' },
]

const ESTADOS = {
  disponible: { label: 'Disponible', color: '#D1FAE5', text: '#065F46' },
  asignado: { label: 'Asignado', color: '#DBEAFE', text: '#1E40AF' },
  entregado: { label: 'Entregado', color: '#E0E7FF', text: '#3730A3' },
  pendiente: { label: 'Pendiente', color: '#FEF3C7', text: '#92400E' },
}

const ICONOS = {
  alimentos: '🍞',
  dinero: '💰',
  bienes: '📦',
  medicamentos: '💊',
  ropa: '👕',
  otros: '📦',
}

export default function DonacionesList({ onVerDetalle }) {
  const [donaciones, setDonaciones] = useState([])
  const [categoria, setCategoria] = useState('todos')
  const [estado, setEstado] = useState('todos')
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarDonaciones()
  }, [categoria, estado])

  async function cargarDonaciones() {
    setCargando(true)
    let data = await listarDonacionesPorCategoria(categoria)
    
    if (estado !== 'todos') {
      data = data.filter(d => d.estado === estado)
    }
    
    setDonaciones(data || [])
    setCargando(false)
  }

  const donacionesFiltradas = donaciones.filter(d => 
    !busqueda || 
    d.titulo?.toLowerCase().includes(busqueda.toLowerCase()) ||
    d.descripcion?.toLowerCase().includes(busqueda.toLowerCase())
  )

  return (
    <div className="lista-container">
      <div className="filtros-row">
        <div className="filtro-group">
          <label>Categoría:</label>
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            {CATEGORIAS.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.icon} {cat.label}</option>
            ))}
          </select>
        </div>

        <div className="filtro-group">
          <label>Estado:</label>
          <select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="todos">Todos</option>
            <option value="disponible">Disponible</option>
            <option value="asignado">Asignado</option>
            <option value="entregado">Entregado</option>
          </select>
        </div>

        <div className="filtro-group search">
          <input
            type="text"
            placeholder="Buscar donaciones..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>

      <div className="resultados-info">
        {donacionesFiltradas.length} donación(es) encontrada(s)
      </div>

      {cargando ? (
        <div className="loading">Cargando...</div>
      ) : donacionesFiltradas.length === 0 ? (
        <div className="empty">No hay donaciones disponibles</div>
      ) : (
        <div className="cards-grid">
          {donacionesFiltradas.map(donacion => {
            const estadoInfo = ESTADOS[donacion.estado] || ESTADOS.pendiente
            const icono = ICONOS[donacion.categoria] || ICONOS.otros
            
            return (
              <div 
                key={donacion.id} 
                className="card donation-card"
                onClick={() => onVerDetalle?.(donacion.id)}
              >
                <div className="card-header">
                  <span className="categoria-badge">
                    {icono} {donacion.categoria}
                  </span>
                  <span 
                    className="estado-badge"
                    style={{ background: estadoInfo.color, color: estadoInfo.text }}
                  >
                    {estadoInfo.label}
                  </span>
                </div>
                
                <h3>{donacion.titulo}</h3>
                <p className="card-desc">{donacion.descripcion}</p>
                
                <div className="card-meta">
                  <span className="cantidad">📦 Cantidad: {donacion.cantidad}</span>
                </div>
                
                {donacion.fecha_creacion && (
                  <div className="card-footer">
                    <span className="fecha">
                      {new Date(donacion.fecha_creacion).toLocaleDateString('es-CO')}
                    </span>
                  </div>
                )}
                
                {donacion.usuarios && (
                  <div className="card-author">
                    👤 Por: {donacion.usuarios.nombre}
                  </div>
                )}

                {donacion.estado === 'disponible' && (
                  <div className="card-cta">
                    <button className="btn-ofertar">Ofrecer Ayuda</button>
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