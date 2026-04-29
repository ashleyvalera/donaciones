import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tipoUsuario, setTipoUsuario] = useState('donante')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const { login } = useAuth()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    
    try {
      await login(email, password)
    } catch (err) {
      if (err.message === 'Invalid login credentials') {
        setError('Email o contraseña incorrectos')
      } else if (err.message.includes('limit')) {
        setError('Límite alcanzado')
      } else {
        setError(err.message)
      }
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-decorations">
        <span className="decoration-heart heart-1">♥</span>
        <span className="decoration-heart heart-2">♥</span>
        <span className="decoration-heart heart-3">♥</span>
        <span className="decoration-heart heart-4">♥</span>
        <span className="decoration-heart heart-5">♥</span>
      </div>
      
      <div className="login-card">
        <div className="login-logo">
          <svg viewBox="0 0 80 80" className="logo-svg">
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
            <path d="M40 62 L40 62" stroke="url(#handGrad)" strokeWidth="6" strokeLinecap="round" className="hand-left"/>
            <path d="M40 62 L40 62" stroke="url(#handGrad)" strokeWidth="6" strokeLinecap="round" className="hand-right"/>
            <path d="M40 52 C40 52 32 44 32 38 C32 32 36 26 40 22 C44 26 42 32 42 38 C42 44 40 52 40 52" 
                  fill="url(#heartGrad)" className="heart-icon"/>
          </svg>
        </div>
        
        <h1 className="login-title">ConexiónSolidaria</h1>
        <p className="login-subtitle">Plataforma de Ayuda Social</p>
        
        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label>Email</label>
            <div className="input-wrapper">
              <span className="input-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                required
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Contraseña</label>
            <div className="input-wrapper">
              <span className="input-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Tipo de Usuario</label>
            <div className="input-wrapper">
              <span className="input-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </span>
              <select
                value={tipoUsuario}
                onChange={(e) => setTipoUsuario(e.target.value)}
              >
                <option value="donante">💝 Donante - Quiero ayudar</option>
                <option value="solicitante">🤲 Solicitante - Necesito ayuda</option>
              </select>
            </div>
          </div>
          
          <button type="submit" disabled={cargando} className="btn-login">
            {cargando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        
        <p className="login-link">
          ¿No tienes cuenta? <a href="/registro">Crear cuenta</a>
        </p>
      </div>
    </div>
  )
}