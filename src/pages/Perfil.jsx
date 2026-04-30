import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function Perfil() {
  const navigate = useNavigate()
  const { usuario, perfil, actualizarPerfil } = useAuth()
  const [cargando, setCargando] = useState(false)
  const [datos, setDatos] = useState({
    nombre: perfil?.nombre || '',
    email: usuario?.email || '',
    telefono: perfil?.telefono || '',
    ubicacion: perfil?.ubicacion || '',
    bio: perfil?.bio || ''
  })

  function handleChange(e) {
    setDatos({...datos, [e.target.name]: e.target.value})
  }

  async function handleGuardar(e) {
    e.preventDefault()
    setCargando(true)
    
    const { error } = await supabase.from('usuarios').update({
      nombre: datos.nombre,
      telefono: datos.telefono,
      ubicacion: datos.ubicacion,
      bio: datos.bio
    }).eq('id', usuario.id)
    
    if (error) {
      alert('Error al actualizar perfil')
    } else {
      alert('¡Perfil actualizado!')
      actualizarPerfil()
    }
    setCargando(false)
  }

  return (
    <div className="perfil-page">
      <div className="perfil-container">
        <h1>Mi Perfil</h1>

        <div className="perfil-header">
          <div className="perfil-avatar">
            {datos.nombre?.charAt(0) || 'U'}
          </div>
          <div className="perfil-info">
            <h2>{datos.nombre || 'Usuario'}</h2>
            <p>{datos.email}</p>
          </div>
        </div>

        <form onSubmit={handleGuardar} className="perfil-form">
          <div className="form-group">
            <label>Nombre completo</label>
            <input
              type="text"
              name="nombre"
              value={datos.nombre}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={datos.email}
              disabled
              className="disabled"
            />
          </div>

          <div className="form-group">
            <label>Teléfono</label>
            <input
              type="tel"
              name="telefono"
              value={datos.telefono}
              onChange={handleChange}
              placeholder="+52 555 123 4567"
            />
          </div>

          <div className="form-group">
            <label>Ubicación</label>
            <input
              type="text"
              name="ubicacion"
              value={datos.ubicacion}
              onChange={handleChange}
              placeholder="Ciudad, colonia..."
            />
          </div>

          <div className="form-group">
            <label>Biografía</label>
            <textarea
              name="bio"
              value={datos.bio}
              onChange={handleChange}
              placeholder="Cuéntanos sobre ti..."
              rows={3}
            />
          </div>

          <div className="perfil-actions">
            <button type="submit" className="btn btn-primary" disabled={cargando}>
              {cargando ? 'Guardando...' : 'Guardar Cambios'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}