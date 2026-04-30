import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { getDashboardRoute } from '../lib/auth'
import './Auth.css'

export default function Login() {
  const navigate = useNavigate()
  const { login, usuario, perfil, cargando, perfilCargando } = useAuth()
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    if (cargando || perfilCargando) return
    
    if (usuario && perfil) {
      navigate(getDashboardRoute(perfil.tipo_usuario), { replace: true })
    }
  }, [usuario, perfil, cargando, perfilCargando, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setEnviando(true)
    
    try {
      await login(formData.email, formData.password)
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <Link to="/" className="logo">
            <span className="logo-icon">🤝</span>
            <span className="logo-text">DonaConexión</span>
          </Link>
          <h1>Bienvenido de nuevo</h1>
          <p>Inicia sesión para continuar ayudando</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}
          
          <div className="form-group">
            <label>Correo electrónico</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              placeholder="tu@email.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              placeholder="Tu contraseña"
              required
            />
          </div>

          <button type="submit" className="btn-submit" disabled={enviando}>
            {enviando ? 'Iniciando...' : 'Iniciar Sesión'}
          </button>
        </form>

        <p className="auth-footer">
          ¿No tienes cuenta? <a href="/registro">Crear Cuenta</a>
        </p>
      </div>
    </div>
  )
}
