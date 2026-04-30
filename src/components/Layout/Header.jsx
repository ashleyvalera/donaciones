import { useAuth } from '../../context/useAuth'
import { isDonanteTipoUsuario } from '../../lib/auth'

function Logo() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" rx="8" fill="#1C1917"/>
      <path d="M16 26C16 26 6 18 6 12C6 8 9 5 13 5C14.5 5 16 6 16 6C16 6 17.5 5 19 5C23 5 26 8 26 12C26 18 16 26 16 26Z" fill="#C4B5A4" fillOpacity="0.9"/>
      <circle cx="12.5" cy="10.5" r="1.5" fill="#1C1917" fillOpacity="0.3"/>
      <circle cx="19.5" cy="10.5" r="1.5" fill="#1C1917" fillOpacity="0.3"/>
      <path d="M11 13C11 13 13 15 16 15C19 15 21 13 21 13" stroke="#1C1917" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}

export default function Header() {
  const { perfil, logout } = useAuth()

  async function handleLogout() {
    await logout()
    window.location.href = '/login'
  }

  return (
    <header className="header">
      <div className="header-logo">
        <div className="logo-icon">
          <Logo />
        </div>
        <div className="header-logo-text">
          <h1>ConexiónSolidaria</h1>
          <span>Plataforma de Ayuda Social</span>
        </div>
      </div>
      
      <div className="header-user">
        {perfil && (
          <div className="user-info">
            <span className="user-name">{perfil.nombre}</span>
            <span className={`user-type ${perfil.tipo_usuario}`}>
              {isDonanteTipoUsuario(perfil.tipo_usuario) ? 'Donante' : 'Solicitante'}
            </span>
          </div>
        )}
        <button onClick={handleLogout} className="btn-logout">
          Cerrar
        </button>
      </div>
    </header>
  )
}
