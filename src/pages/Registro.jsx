import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { getDashboardRoute, normalizeTipoUsuario } from '../lib/auth'
import './Auth.css'

export default function Registro() {
  const [searchParams] = useSearchParams()
  const tipoDefault = normalizeTipoUsuario(searchParams.get('tipo') || 'donante')
  
  const navigate = useNavigate()
  const { registro, perfilCargando } = useAuth()
  
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmarPassword: '',
    tipo_usuario: tipoDefault,
    telefono: ''
  })
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    
    if (formData.password !== formData.confirmarPassword) {
      setError('Las contraseñas no coinciden')
      return
    }
    
    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }

    setCargando(true)
    try {
      const data = await registro(formData.email, formData.password, formData.nombre, formData.tipo_usuario)

      navigate(getDashboardRoute(data.user?.user_metadata?.tipo_usuario || formData.tipo_usuario), { replace: true })
    } catch (err) {
      setError(err.message || 'Error al registrarse')
    } finally {
      setCargando(false)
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
          <h1>Crear Cuenta</h1>
          <p>Únete a nuestra comunidad de ayuda</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}
          
          <div className="form-group">
            <label>Tipo de cuenta</label>
            <div className="tipo-toggle">
              <button
                type="button"
                className={formData.tipo_usuario === 'receptor' ? 'active' : ''}
                onClick={() => setFormData({...formData, tipo_usuario: 'receptor'})}
              >
                🆘 Necesito Ayuda
              </button>
              <button
                type="button"
                className={formData.tipo_usuario === 'donante' ? 'active' : ''}
                onClick={() => setFormData({...formData, tipo_usuario: 'donante'})}
              >
                💚 Quiero Ayudar
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Nombre completo</label>
            <input
              type="text"
              value={formData.nombre}
              onChange={(e) => setFormData({...formData, nombre: e.target.value})}
              placeholder="Tu nombre"
              required
            />
          </div>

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
            <label>Teléfono (opcional)</label>
            <input
              type="tel"
              value={formData.telefono}
              onChange={(e) => setFormData({...formData, telefono: e.target.value})}
              placeholder="55 1234 5678"
            />
          </div>

          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              placeholder="Mínimo 6 caracteres"
              required
            />
          </div>

          <div className="form-group">
            <label>Confirmar contraseña</label>
            <input
              type="password"
              value={formData.confirmarPassword}
              onChange={(e) => setFormData({...formData, confirmarPassword: e.target.value})}
              placeholder="Repite tu contraseña"
              required
            />
          </div>

          <button type="submit" className="btn-submit" disabled={cargando || perfilCargando}>
            {cargando || perfilCargando ? 'Creando cuenta...' : 'Crear Cuenta'}
          </button>
        </form>

        <p className="auth-footer">
          ¿Ya tienes cuenta? <a href="/login">Iniciar Sesión</a>
        </p>
      </div>
    </div>
  )
}
