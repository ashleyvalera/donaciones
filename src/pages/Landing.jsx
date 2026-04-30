import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import './Landing.css'

const CASOS_DESTACADOS = [
  {
    id: '1',
    titulo: 'Familia necesita alimentos',
    categoria: 'alimentos',
    urgencia: 'alta',
    descripcion: 'Familia de 4 personas necesita ayuda con alimentación básica',
    ubicacion: 'Ciudad de México',
    estado: 'pendiente',
    imagen: 'https://images.unsplash.com/photo-1593113598332-c6a992e7b2af?w=400'
  },
  {
    id: '2',
    titulo: 'Útiles escolares para niños',
    categoria: 'educacion',
    urgency: 'media',
    descripcion: 'Necesitamos útiles escolares para el ciclo escolar 2024',
    ubicacion: 'Guadalajara',
    estado: 'pendiente',
    imagen: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400'
  },
  {
    id: '3',
    titulo: 'Medicamentos para adulto mayor',
    categoria: 'salud',
    urgencia: 'alta',
    descripcion: 'Adulto mayor necesita medicamentos para diabetes e hipertensión',
    ubicacion: 'Monterrey',
    estado: 'pendiente',
    imagen: 'https://images.unsplash.com/photo-1559757148-5c350d0bf2e3?w=400'
  }
]

const CATEGORIAS = {
  alimentos: { icon: '🍞', label: 'Alimentos', color: '#22C55E' },
  salud: { icon: '💊', label: 'Salud', color: '#EF4444' },
  educacion: { icon: '📚', label: 'Educación', color: '#8B5CF6' },
  vivienda: { icon: '🏠', label: 'Vivienda', color: '#F59E0B' },
  ropa: { icon: '👕', label: 'Ropa', color: '#3B82F6' },
  dinero: { icon: '💰', label: 'Dinero', color: '#10B981' },
  otro: { icon: '❓', label: 'Otro', color: '#6B7280' }
}

const URGENCIAS = {
  alta: { label: 'Urgente', color: '#DC2626' },
  media: { label: 'Necesario', color: '#F59E0B' },
  baja: { label: ' puede esperar', color: '#22C55E' }
}

export default function Landing() {
  const [casos, setCasos] = useState([])
  const [cargando, setCargando] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    cargarCasos()
  }, [])

  async function cargarCasos() {
    setCargando(true)
    const { data } = await supabase
      .from('solicitudes')
      .select('*, usuarios(nombre)')
      .eq('estado', 'pendiente')
      .order('created_at', { ascending: false })
      .limit(6)
    setCasos(data || [])
    setCargando(false)
  }

  function handleNecesitoAyuda() {
    navigate('/seleccionar-tipo?tipo=receptor')
  }

  function handleQuieroDonar() {
    navigate('/seleccionar-tipo?tipo=donador')
  }

  return (
    <div className="landing">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">
            <span className="logo-icon">🤝</span>
            <span className="logo-text">DonaConexión</span>
          </Link>
          <nav className="nav-links">
            <Link to="/login" className="nav-link">Iniciar Sesión</Link>
            <Link to="/registro" className="nav-link btn-register">Registrarse</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Conectamos a quienes necesitan <span className="highlight">ayuda</span> con quienes pueden <span className="highlight">dar</span>
          </h1>
          <p className="hero-subtitle">
            Una plataforma comunitaria donde personas que atraviesan situaciones difíciles pueden solicitar ayuda y recibir apoyo de donors Voluntarios solidarios.
          </p>
          <div className="hero-buttons">
            <button className="btn btn-primary" onClick={handleNecesitoAyuda}>
              🆘 Necesito Ayuda
            </button>
            <button className="btn btn-secondary" onClick={handleQuieroDonar}>
              💚 Quiero Donar
            </button>
          </div>
        </div>
        <div className="hero-image">
          <div className="hero-visual">
            <div className="floating-cards">
              <div className="float-card card-1">🤝</div>
              <div className="float-card card-2">💚</div>
              <div className="float-card card-3">❤️</div>
            </div>
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="how-it-works">
        <h2 className="section-title">¿Cómo funciona?</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <div className="step-icon">📝</div>
            <h3>Publica tu caso</h3>
            <p>Describe tu situación y qué tipo de ayuda necesitas</p>
          </div>
          <div className="step-connector"></div>
          <div className="step">
            <div className="step-number">2</div>
            <div className="step-icon">👀</div>
            <h3>Revisan tu caso</h3>
            <p>Donadores y voluntarios ven tu solicitud</p>
          </div>
          <div className="step-connector"></div>
          <div className="step">
            <div className="step-number">3</div>
            <div className="step-icon">💬</div>
            <h3>Contactan</h3>
            <p>Se puten en contacto contigo para coordinar la ayuda</p>
          </div>
          <div className="step-connector"></div>
          <div className="step">
            <div className="step-number">4</div>
            <div className="step-icon">❤️</div>
            <h3>Recibes ayuda</h3>
            <p>¡Recibes el apoyo que necesitas!</p>
          </div>
        </div>
      </section>

      {/* Casos destacados */}
      <section className="featured-cases">
        <h2 className="section-title">Casos que necesitan ayuda</h2>
        <p className="section-subtitle">Personas que están buscando apoyo en este momento</p>
        
        {cargando ? (
          <div className="loading">Cargando casos...</div>
        ) : casos.length === 0 ? (
          <div className="empty-casos">
            <p>Por el momento no hay casos publicados.</p>
            <p>¡Sé el primero en publicar!</p>
          </div>
        ) : (
          <div className="casos-grid">
            {casos.map(caso => {
              const cat = CATEGORIAS[caso.categoria] || CATEGORIAS.otro
              const urgencia = URGENCIAS[caso.urgencia] || URGENCIAS.baja
              
              return (
                <div key={caso.id} className="caso-card" onClick={() => navigate(`/caso/${caso.id}`)}>
                  <div className="caso-imagen">
                    {caso.imagen_url ? (
                      <img src={caso.imagen_url} alt={caso.titulo} />
                    ) : (
                      <div className="caso-placeholder">{cat.icon}</div>
                    )}
                    <span className="caso-categoria" style={{ background: cat.color }}>
                      {cat.icon} {cat.label}
                    </span>
                  </div>
                  <div className="caso-content">
                    <div className="caso-urgencia" style={{ color: urgencia.color }}>
                      {urgencia.label}
                    </div>
                    <h3>{caso.descripcion?.substring(0, 60)}...</h3>
                    <p className="caso-desc">{caso.descripcion}</p>
                    <div className="caso-meta">
                      <span>📍 {caso.ubicacion}</span>
                    </div>
                    {caso.usuarios && (
                      <div className="caso-autor">
                        Por: {caso.usuarios.nombre}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
        
        <div className="casos-cta">
          <button className="btn btn-primary" onClick={handleQuieroDonar}>
            Ver todos los casos
          </button>
        </div>
      </section>

      {/* Estadísticas */}
      <section className="stats">
        <div className="stats-container">
          <div className="stat">
            <div className="stat-icon">👥</div>
            <div className="stat-number">1,234+</div>
            <div className="stat-label">Usuarios registrados</div>
          </div>
          <div className="stat">
            <div className="stat-icon">🤝</div>
            <div className="stat-number">567+</div>
            <div className="stat-label">Casos atendidos</div>
          </div>
          <div className="stat">
            <div className="stat-icon">💚</div>
            <div className="stat-number">890+</div>
            <div className="stat-label">Donadores activos</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="logo-icon">🤝</span>
            <span className="logo-text">DonaConexión</span>
            <p>Conectando нужды con quienes pueden ayudar</p>
          </div>
          <div className="footer-links">
            <div className="footer-column">
              <h4>Plataforma</h4>
              <Link to="/">Inicio</Link>
              <Link to="/login">Iniciar Sesión</Link>
              <Link to="/registro">Registrarse</Link>
            </div>
            <div className="footer-column">
              <h4>Legal</h4>
              <a href="#">Términos</a>
              <a href="#">Privacidad</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2024 DonaConexión. Hecho con ❤️ para ayudar.</p>
        </div>
      </footer>
    </div>
  )
}