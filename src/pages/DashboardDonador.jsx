import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import './Dashboard.css'

export default function DashboardDonador() {
  const { usuario, perfil, logout } = useAuth()
  const navigate = useNavigate()
  const [casos, setCasos] = useState([])
  const [filtro, setFiltro] = useState('todos')
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarCasos()
  }, [filtro])

  async function cargarCasos() {
    setCargando(true)
    let query = supabase
      .from('solicitudes')
      .select('*, usuarios(nombre)')
      .eq('estado', 'pendiente')
      .order('created_at', { ascending: false })
    
    const { data } = await query
    setCasos(data || [])
    setCargando(false)
  }

  const casosFiltrados = casos.filter(c => 
    !busqueda || 
    c.descripcion?.toLowerCase().includes(busqueda.toLowerCase()) ||
    c.ubicacion?.toLowerCase().includes(busqueda.toLowerCase())
  )

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <Link to="/" className="sidebar-logo">
          <span>🤝</span> DonaConexión
        </Link>
        
        <nav className="sidebar-nav">
          <Link to="/donador" className="sidebar-link active">
            <span>🔍</span> Explorar Casos
          </Link>
          <Link to="/chat" className="sidebar-link">
            <span>💬</span> Mis Chats
          </Link>
          <Link to="/perfil" className="sidebar-link">
            <span>👤</span> Mi Perfil
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button onClick={logout} className="sidebar-logout">
            🚪 Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="main-header">
          <div>
            <h1>Explorar Casos</h1>
            <p>Encuentra personas que necesitan tu ayuda</p>
          </div>
        </header>

        {/* Filters */}
        <div className="filters-bar">
          <input
            type="text"
            placeholder="Buscar por descripción o ubicación..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="search-input"
          />
          
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="todos">Todas las categorías</option>
            <option value="alimentos">Alimentos</option>
            <option value="salud">Salud</option>
            <option value="educacion">Educación</option>
            <option value="vivienda">Vivienda</option>
            <option value="ropa">Ropa</option>
            <option value="dinero">Dinero</option>
          </select>
        </div>

        {/* Grid de casos */}
        {cargando ? (
          <div className="loading">Cargando...</div>
        ) : casosFiltrados.length === 0 ? (
          <div className="empty-state">
            <p>No hay casos disponibles en este momento</p>
          </div>
        ) : (
          <div className="casos-grid">
            {casosFiltrados.map(caso => {
              const esUrgente = caso.nivel_necesidad >= 8
              
              return (
                <div 
                  key={caso.id} 
                  className={`caso-card ${esUrgente ? 'urgente' : ''}`}
                  onClick={() => navigate(`/caso/${caso.id}`)}
                >
                  {esUrgente && <div className="urgente-badge">⚠️ URGENTE</div>}
                  
                  <div className="caso-card-header">
                    <span className="caso-categoria">{caso.categoria}</span>
                    <span className="caso-fecha">
                      {new Date(caso.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <h3>{caso.descripcion?.substring(0, 80)}...</h3>
                  <p>{caso.descripcion}</p>
                  
                  <div className="caso-card-meta">
                    <span>📍 {caso.ubicacion}</span>
                    <span>📊 Nivel: {caso.nivel_necesidad}/10</span>
                  </div>
                  
                  <div className="caso-card-autor">
                    👤 {caso.usuarios?.nombre}
                  </div>
                  
                  <div className="caso-card-actions">
                    <button className="btn btn-primary btn-sm">
                      💚 Ofrecer Ayuda
                    </button>
                    <button className="btn btn-outline btn-sm">
                      💬 Contactar
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}