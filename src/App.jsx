import { useState } from 'react'
import { useAuth } from './context/AuthContext'
import Login from './components/Auth/Login'

const MOCK_DONACIONES = [
  { id: 1, titulo: 'Cesta básica de alimentos', descripcion: 'Arroz, frijoles, aceite, azúcar, café', cantidad: 5, estado: 'disponible', tipo: 'alimentos' },
  { id: 2, titulo: 'Ropa de invierno', descripcion: 'Abrigos, guantes, bufandas para niños', cantidad: 12, estado: 'disponible', tipo: 'ropa' },
  { id: 3, titulo: 'Medicamentos', descripcion: 'Paracetamol, ibuprofeno, vitaminas', cantidad: 20, estado: 'disponible', tipo: 'medicamentos' },
  { id: 4, titulo: 'Útiles escolares', descripcion: 'Cuadernos, lápices, colores', cantidad: 30, estado: 'disponible', tipo: 'articulos_escolares' },
  { id: 5, titulo: 'Donación económica', descripcion: 'Fondos para transporte de ayuda', cantidad: 100, estado: 'disponible', tipo: 'dinero' },
  { id: 6, titulo: 'Calzado usado', descripcion: 'Zapatos y sandalias en buen estado', cantidad: 8, estado: 'disponible', tipo: 'ropa' },
]

const TIPOS_ICONOS = {
  alimentos: '🍞',
  ropa: '👕',
  medicamentos: '💊',
  articulos_escolares: '📚',
  dinero: '💰',
  otros: '📦'
}

const TIPOS_COLORES = {
  alimentos: 'bg-green-100',
  ropa: 'bg-blue-100',
  medicamentos: 'bg-red-100',
  articulos_escolares: 'bg-purple-100',
  dinero: 'bg-yellow-100',
  otros: 'bg-gray-100'
}

export default function App() {
  const { usuario, cargando, logout } = useAuth()
  const [vista, setVista] = useState('dashboard')

  if (cargando) {
    return (
      <div style={styles.loading}>
        <div style={styles.spinner}>♥</div>
        <p>Cargando...</p>
      </div>
    )
  }

  if (!usuario) {
    return <Login />
  }

  const totales = {
    donaciones: MOCK_DONACIONES.length,
    personas: MOCK_DONACIONES.reduce((acc, d) => acc + d.cantidad, 0),
    impacto: MOCK_DONACIONES.filter(d => d.tipo === 'dinero').reduce((acc, d) => acc + d.cantidad, 0) * 10
  }

  const userEmail = usuario.email || 'usuario@ejemplo.com'
  const userRole = 'donante'

  return (
    <div style={styles.app}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarLogo}>
          <svg viewBox="0 0 36 36" style={{ width: 36, height: 36 }}>
            <defs>
              <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F472B6" />
                <stop offset="100%" stopColor="#EC4899" />
              </linearGradient>
              <linearGradient id="handGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#818CF8" />
                <stop offset="100%" stopColor="#6366F1" />
              </linearGradient>
            </defs>
            <path d="M18 28 L18 28" stroke="url(#handGrad)" strokeWidth="3" strokeLinecap="round">
              <animate attributeName="d" values="M18 28 L18 28;M18 25 L18 25;M18 28 L18 28" dur="2s" repeatCount="indefinite" />
            </path>
            <path d="M18 28 L18 28" stroke="url(#handGrad)" strokeWidth="3" strokeLinecap="round">
              <animate attributeName="d" values="M18 28 L18 28;M18 25 L18 25;M18 28 L18 28" dur="2s" repeatCount="indefinite" begin="0.3s" />
            </path>
            <path d="M18 23 C18 23 14 19 14 16 C14 13 15 11 18 9 C21 11 20 13 20 16 C20 19 18 23 18 23" fill="url(#heartGrad)">
              <animate attributeName="d" values="M18 23 C18 23 14 19 14 16 C14 13 15 11 18 9 C21 11 20 13 20 16 C20 19 18 23 18 23;M18 22 C18 22 15 18 15 16 C15 14 16 12 18 10 C20 12 19 14 19 16 C19 18 18 22 18 22;M18 23 C18 23 14 19 14 16 C14 13 15 11 18 9 C21 11 20 13 20 16 C20 19 18 23 18 23" dur="1.5s" repeatCount="indefinite" />
            </path>
          </svg>
          <span style={styles.sidebarTitle}>ConexiónSolidaria</span>
        </div>

        <nav style={styles.nav}>
          <button style={vista === 'dashboard' ? styles.navItemActive : styles.navItem} onClick={() => setVista('dashboard')}>
            <span>🏠</span> Inicio
          </button>
          <button style={vista === 'donaciones' ? styles.navItemActive : styles.navItem} onClick={() => setVista('donaciones')}>
            <span>📦</span> Donaciones
          </button>
          <button style={vista === 'crear' ? styles.navItemActive : styles.navItem} onClick={() => setVista('crear')}>
            <span>➕</span> Nueva Donación
          </button>
          <button style={vista === 'solicitudes' ? styles.navItemActive : styles.navItem} onClick={() => setVista('solicitudes')}>
            <span>📝</span> Solicitudes
          </button>
          <button style={vista === 'urgentes' ? styles.navItemActive : styles.navItem} onClick={() => setVista('urgentes')}>
            <span>🎯</span> Casos Urgentes
          </button>
          <button style={vista === 'matches' ? styles.navItemActive : styles.navItem} onClick={() => setVista('matches')}>
            <span>🤝</span> Matches
          </button>
          <button style={vista === 'coordinacion' ? styles.navItemActive : styles.navItem} onClick={() => setVista('coordinacion')}>
            <span>📍</span> Coordinación
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div style={styles.main}>
        {/* Header */}
        <header style={styles.header}>
          <div></div>
          <div style={styles.headerRight}>
            <span style={styles.userEmail}>{userEmail}</span>
            <span style={styles.badge}>{userRole === 'donante' ? 'Donante' : 'Solicitante'}</span>
            <button type="button" onClick={logout} style={styles.btnLogout}>Salir</button>
          </div>
        </header>

        {/* Content */}
        <main style={styles.content}>
          {vista === 'dashboard' && <DashboardView totales={totales} />}
          {vista === 'donaciones' && <DonacionesView />}
          {vista === 'crear' && <CrearView />}
          {vista === 'solicitudes' && <SolicitudesView />}
          {vista === 'urgentes' && <UrgentesView />}
          {vista === 'matches' && <MatchesView />}
          {vista === 'coordinacion' && <CoordinacionView />}
        </main>
      </div>
    </div>
  )
}

function DashboardView({ totales }) {
  return (
    <div style={styles.container}>
      {/* Welcome Card */}
      <div style={styles.welcomeCard}>
        <span style={styles.welcomeDecor}>♥</span>
        <h2 style={styles.welcomeTitle}>¡Bienvenida de nuevo!</h2>
        <p style={styles.welcomeText}>Gracias por ser parte de esta comunidad de ayuda. Cada donación cuenta para hacer del mundo un lugar mejor.</p>
      </div>

      {/* Stats */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)' }}>
            📦
          </div>
          <div style={styles.statValue}>{totales.donaciones}</div>
          <div style={styles.statLabel}>Donaciones Totales</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, background: 'linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%)' }}>
            👥
          </div>
          <div style={styles.statValue}>{totales.personas}</div>
          <div style={styles.statLabel}>Personas Ayudadas</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, background: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)' }}>
            💝
          </div>
          <div style={styles.statValue}>${totales.impacto}</div>
          <div style={styles.statLabel}>Impacto Generado</div>
        </div>
      </div>

      {/* Recent Donations */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Tus Donaciones Recientes</h3>
        <div style={styles.grid}>
          {MOCK_DONACIONES.slice(0, 4).map(donacion => (
            <DonacionCard key={donacion.id} donacion={donacion} />
          ))}
        </div>
      </div>
    </div>
  )
}

function DonacionesView() {
  return (
    <div style={styles.container}>
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Mis Donaciones</h3>
        <div style={styles.grid}>
          {MOCK_DONACIONES.map(donacion => (
            <DonacionCard key={donacion.id} donacion={donacion} />
          ))}
        </div>
      </div>
    </div>
  )
}

function DonacionCard({ donacion }) {
  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <div style={{ ...styles.cardIcon, background: TIPOS_COLORES[donacion.tipo] }}>
          {TIPOS_ICONOS[donacion.tipo]}
        </div>
        <span style={styles.badgeEstado}>{donacion.estado}</span>
      </div>
      <h4 style={styles.cardTitle}>{donacion.titulo}</h4>
      <p style={styles.cardDesc}>{donacion.descripcion}</p>
      <div style={styles.cardMeta}>
        <span style={styles.categoria}>{donacion.tipo}</span>
        <span style={styles.cantidad}>x{donacion.cantidad}</span>
      </div>
    </div>
  )
}

function CrearView() {
  return (
    <div style={styles.container}>
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Nueva Donación</h3>
        <div style={styles.form}>
          <input style={styles.input} placeholder="Título de la donación" />
          <select style={styles.input}>
            <option value="">Seleccionar tipo</option>
            <option value="alimentos">🍞 Alimentos</option>
            <option value="dinero">💰 Dinero</option>
            <option value="ropa">👕 Ropa</option>
            <option value="medicamentos">💊 Medicamentos</option>
            <option value="articulos_escolares">📚 Artículos escolares</option>
            <option value="otros">📦 Otros</option>
          </select>
          <textarea style={{ ...styles.input, minHeight: 120 }} placeholder="Descripción" />
          <input style={styles.input} type="number" placeholder="Cantidad" />
          <button style={styles.btnPrimary}>Crear Donación</button>
        </div>
      </div>
    </div>
  )
}

function SolicitudesView() {
  return (
    <div style={styles.container}>
      <div style={styles.empty}>No hay solicitudes pendientes en este momento.</div>
    </div>
  )
}

function UrgentesView() {
  return (
    <div style={styles.container}>
      <div style={styles.empty}>No hay casos urgentes en este momento.</div>
    </div>
  )
}

function MatchesView() {
  return (
    <div style={styles.container}>
      <div style={styles.empty}>No hay matches activos.</div>
    </div>
  )
}

function CoordinacionView() {
  return (
    <div style={styles.container}>
      <div style={styles.empty}>No hay coordinaciones pendientes.</div>
    </div>
  )
}

const styles = {
  loading: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #E0E7FF 0%, #F3E8FF 50%, #FCE7F3 100%)',
    gap: 16,
  },
  spinner: {
    fontSize: '2rem',
    animation: 'pulse 1s ease-in-out infinite',
  },
  app: {
    display: 'flex',
    minHeight: '100vh',
    fontFamily: "'Nunito', 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  sidebar: {
    width: 260,
    background: 'linear-gradient(180deg, #312E81 0%, #4C1D95 100%)',
    padding: '24px 0',
    display: 'flex',
    flexDirection: 'column',
  },
  sidebarLogo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '0 20px',
    marginBottom: 24,
  },
  sidebarTitle: {
    color: 'white',
    fontSize: '1.1rem',
    fontWeight: 700,
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '14px 20px',
    background: 'transparent',
    border: 'none',
    color: 'rgba(255,255,255,0.65)',
    fontSize: '0.9rem',
    cursor: 'pointer',
    textAlign: 'left',
    borderRadius: 12,
    margin: '0 8px',
    transition: 'all 0.2s',
  },
  navItemActive: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '14px 20px',
    background: 'rgba(255,255,255,0.15)',
    border: 'none',
    color: 'white',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    textAlign: 'left',
    borderRadius: 12,
    margin: '0 8px',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    background: '#F1F5F9',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 28px',
    background: 'white',
    borderBottom: '1px solid #E2E8F0',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  userEmail: {
    color: '#475569',
    fontSize: '0.9rem',
  },
  badge: {
    background: 'linear-gradient(135deg, #818CF8 0%, #6366F1 100%)',
    color: 'white',
    padding: '6px 14px',
    borderRadius: 20,
    fontSize: '0.75rem',
    fontWeight: 600,
  },
  btnLogout: {
    padding: '10px 18px',
    background: 'transparent',
    border: '2px solid #E2E8F0',
    borderRadius: 10,
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#64748B',
    position: 'relative',
    zIndex: 100,
  },
  content: {
    flex: 1,
    padding: 28,
    overflowY: 'auto',
  },
  container: {
    maxWidth: 1200,
    margin: '0 auto',
  },
  welcomeCard: {
    background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
    padding: 32,
    borderRadius: 20,
    marginBottom: 28,
    color: 'white',
    position: 'relative',
    overflow: 'hidden',
  },
  welcomeDecor: {
    position: 'absolute',
    right: -20,
    top: -20,
    fontSize: 120,
    opacity: 0.15,
    transform: 'rotate(15deg)',
  },
  welcomeTitle: {
    fontSize: '1.8rem',
    fontWeight: 700,
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: '1rem',
    opacity: 0.9,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: 20,
    marginBottom: 28,
  },
  statCard: {
    background: 'white',
    padding: 24,
    borderRadius: 16,
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    border: '1px solid #E2E8F0',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    marginBottom: 16,
  },
  statValue: {
    fontSize: '2rem',
    fontWeight: 700,
    color: '#1E293B',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: '0.85rem',
    color: '#64748B',
  },
  section: {
    background: 'white',
    padding: 28,
    borderRadius: 20,
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    border: '1px solid #E2E8F0',
  },
  sectionTitle: {
    fontSize: '1.3rem',
    fontWeight: 700,
    color: '#1E293B',
    marginBottom: 20,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: 20,
  },
  card: {
    background: 'white',
    padding: 24,
    borderRadius: 16,
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
    border: '1px solid #E2E8F0',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
  },
  badgeEstado: {
    padding: '6px 12px',
    borderRadius: 20,
    fontSize: '0.7rem',
    fontWeight: 600,
    background: '#D1FAE5',
    color: '#065F46',
  },
  cardTitle: {
    fontSize: '1.1rem',
    fontWeight: 600,
    color: '#1E293B',
    marginBottom: 8,
  },
  cardDesc: {
    color: '#64748B',
    fontSize: '0.9rem',
    lineHeight: 1.6,
    marginBottom: 16,
  },
  cardMeta: {
    display: 'flex',
    gap: 12,
    fontSize: '0.8rem',
  },
  categoria: {
    background: '#F1F5F9',
    padding: '6px 12px',
    borderRadius: 8,
    fontWeight: 600,
    color: '#475569',
    textTransform: 'capitalize',
  },
  cantidad: {
    background: '#F1F5F9',
    padding: '6px 12px',
    borderRadius: 8,
    fontWeight: 600,
    color: '#475569',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  input: {
    padding: '14px 18px',
    borderRadius: 12,
    border: '2px solid #E2E8F0',
    fontSize: '0.95rem',
    background: '#F8FAFC',
    width: '100%',
    boxSizing: 'border-box',
  },
  btnPrimary: {
    padding: '16px 28px',
    background: 'linear-gradient(135deg, #818CF8 0%, #6366F1 100%)',
    color: 'white',
    border: 'none',
    borderRadius: 12,
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  empty: {
    textAlign: 'center',
    padding: 60,
    color: '#94A3B8',
    background: 'white',
    borderRadius: 16,
    border: '2px dashed #E2E8F0',
    fontSize: '1rem',
  },
}