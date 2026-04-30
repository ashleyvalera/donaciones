import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import './Dashboard.css'

const ESTADOS = {
  pendiente: { label: 'Pendiente', color: '#F59E0B' },
  en_proceso: { label: 'En Proceso', color: '#3B82F6' },
  completado: { label: 'Completado', color: '#10B981' },
  cancelado: { label: 'Cancelado', color: '#EF4444' }
}

export default function DashboardReceptor() {
  const { usuario, perfil, logout } = useAuth()
  const navigate = useNavigate()
  const [misCasos, setMisCasos] = useState([])
  const [matches, setMatches] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    if (usuario) {
      cargarDatos()
    }
  }, [usuario])

  async function cargarDatos() {
    setCargando(true)
    
    const [casosRes, matchesRes] = await Promise.all([
      supabase.from('solicitudes').select('*').eq('usuario_id', usuario.id).order('created_at', { ascending: false }),
      supabase.from('matches').select('*, donacion_id, solicitudes(descripcion)').eq('solicitud_id', usuario.id).order('created_at', { ascending: false })
    ])
    
    setMisCasos(casosRes.data || [])
    setMatches(matchesRes.data || [])
    setCargando(false)
  }

  const stats = {
    total: misCasos.length,
    pendientes: misCasos.filter(c => c.estado === 'pendiente').length,
    activos: misCasos.filter(c => c.estado === 'en_proceso').length,
    completados: misCasos.filter(c => c.estado === 'completado').length
  }

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <Link to="/" className="sidebar-logo">
          <span>🤝</span> DonaConexión
        </Link>
        
        <nav className="sidebar-nav">
          <Link to="/dashboard" className="sidebar-link active">
            <span>🏠</span> Mi Dashboard
          </Link>
          <Link to="/nuevo-caso" className="sidebar-link">
            <span>➕</span> Nuevo Caso
          </Link>
          <Link to="/chat" className="sidebar-link">
            <span>💬</span> Mensajes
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
            <h1>¡Bienvenido, {perfil?.nombre || usuario.email}!</h1>
            <p>Aquí están tus casos y el estado de tus solicitudes</p>
          </div>
          <Link to="/nuevo-caso" className="btn btn-primary">
            ➕ Nuevo Caso
          </Link>
        </header>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-icon">📋</span>
            <div className="stat-info">
              <div className="stat-number">{stats.total}</div>
              <div className="stat-label">Total casos</div>
            </div>
          </div>
          <div className="stat-card pending">
            <span className="stat-icon">⏳</span>
            <div className="stat-info">
              <div className="stat-number">{stats.pendientes}</div>
              <div className="stat-label">Pendientes</div>
            </div>
          </div>
          <div className="stat-card active">
            <span className="stat-icon">🔄</span>
            <div className="stat-info">
              <div className="stat-number">{stats.activos}</div>
              <div className="stat-label">En Proceso</div>
            </div>
          </div>
          <div className="stat-card completed">
            <span className="stat-icon">✅</span>
            <div className="stat-info">
              <div className="stat-number">{stats.completados}</div>
              <div className="stat-label">Completados</div>
            </div>
          </div>
        </div>

        {/* Mis Casos */}
        <section className="section">
          <h2>Mis Casos</h2>
          
          {cargando ? (
            <div className="loading">Cargando...</div>
          ) : misCasos.length === 0 ? (
            <div className="empty-state">
              <p>No has publicado ningún caso todavía</p>
              <Link to="/nuevo-caso" className="btn btn-primary">
                Crear Mi Primer Caso
              </Link>
            </div>
          ) : (
            <div className="casos-list">
              {misCasos.map(caso => {
                const estado = ESTADOS[caso.estado] || ESTADOS.pendiente
                return (
                  <div key={caso.id} className="caso-item" onClick={() => navigate(`/caso/${caso.id}`)}>
                    <div className="caso-item-header">
                      <h3>{caso.descripcion?.substring(0, 50)}...</h3>
                      <span className="caso-estado" style={{ background: estado.color }}>
                        {estado.label}
                      </span>
                    </div>
                    <p>{caso.descripcion}</p>
                    <div className="caso-item-meta">
                      <span>📍 {caso.ubicacion}</span>
                      <span>📅 {new Date(caso.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Matches */}
        <section className="section">
          <h2>Interesados en Mi Caso</h2>
          
          {matches.length === 0 ? (
            <div className="empty-state">
              <p>No hay nadie interesado todavía</p>
            </div>
          ) : (
            <div className="matches-list">
              {matches.map(match => (
                <div key={match.id} className="match-item">
                  <div className="match-info">
                    <h4>Match #{match.id.substring(0, 8)}</h4>
                    <p>{match.solicitudes?.descripcion}</p>
                  </div>
                  <div className="match-actions">
                    <Link to="/chat" className="btn btn-sm">💬 Chatear</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}