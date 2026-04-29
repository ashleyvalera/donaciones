import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

export default function Registro() {
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tipo_usuario, setTipo_usuario] = useState('solicitante')
  const [error, setError] = useState('')
  const [exito, setExito] = useState(false)
  const [cargando, setCargando] = useState(false)
  const { registro } = useAuth()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    
    try {
      await registro(email, password, nombre, tipo_usuario)
      setExito(true)
    } catch (err) {
      const msg = err.message
      if (msg.includes('already registered')) {
        setError('Este email ya está registrado.')
      } else if (msg.includes('limit')) {
        setError('Límite alcanzado')
      } else {
        setError(msg)
      }
    } finally {
      setCargando(false)
    }
  }

  if (exito) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>¡Registro exitoso!</h2>
          <p className="subtitle">Ahora puedes iniciar sesión.</p>
          <p className="auth-link">
            <a href="/login">Iniciar sesión</a>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Crear Cuenta</h2>
        <p className="subtitle">Únete a la comunidad</p>
        
        <form onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label>Nombre</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Tu nombre"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>
          
          <div className="form-group">
            <label>Tipo de usuario</label>
            <select value={tipo_usuario} onChange={(e) => setTipo_usuario(e.target.value)}>
              <option value="solicitante">Solicitante</option>
              <option value="donante">Donante</option>
            </select>
          </div>
          
          <button type="submit" disabled={cargando} className="btn-primary">
            {cargando ? 'Creando...' : 'Crear Cuenta'}
          </button>
        </form>
        
        <p className="auth-link">
          ¿Ya tienes cuenta? <a href="/login">Iniciar sesión</a>
        </p>
      </div>
    </div>
  )
}