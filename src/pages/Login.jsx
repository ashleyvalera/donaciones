import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

export default function Login() {
  const navigate = useNavigate()
  const { login, usuario, perfil, cargando } = useAuth()
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    if (usuario && perfil && enviando) {
      setEnviando(false)
    }
    
    if (cargando) return
    
    if (usuario && perfil) {
      navigate(perfil.tipo_usuario === 'donante' || perfil.tipo_usuario === 'donador' ? '/donador' : '/dashboard', { replace: true })
    }
  }, [usuario, perfil, cargando, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setEnviando(true)
    
    try {
      await login(formData.email, formData.password)
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión')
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