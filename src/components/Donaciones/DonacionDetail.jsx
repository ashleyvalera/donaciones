import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { obtenerDonacionPorId, crearMatch } from '../../lib/api'

const CATEGORIAS = {
  alimentos: { label: 'Alimentos', icon: '🍞' },
  dinero: { label: 'Dinero', icon: '💰' },
  bienes: { label: 'Bienes', icon: '📦' },
  medicamentos: { label: 'Medicamentos', icon: '💊' },
  ropa: { label: 'Ropa', icon: '👕' },
  otros: { label: 'Otros', icon: '📦' },
}

const ESTADOS = {
  disponible: { label: 'Disponible', color: '#D1FAE5', text: '#065F46' },
  asignado: { label: 'Asignado', color: '#DBEAFE', text: '#1E40AF' },
  entregado: { label: 'Entregado', color: '#E0E7FF', text: '#3730A3' },
  pendiente: { label: 'Pendiente', color: '#FEF3C7', text: '#92400E' },
}

export default function DonacionDetail({ donacionId, onVolver, onCrearMatch }) {
  const [donacion, setDonacion] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [mostrarMatch, setMostrarMatch] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [cargandoMatch, setCargandoMatch] = useState(false)
  const { usuario, esReceptor } = useAuth()

  useEffect(() => {
    if (donacionId) cargarDonacion()
  }, [donacionId])

  async function cargarDonacion() {
    setCargando(true)
    const data = await obtenerDonacionPorId(donacionId)
    setDonacion(data)
    setCargando(false)
  }

  async function handleCrearMatch() {
    if (!mensaje.trim()) {
      alert('Por favor escribe un mensaje al receptor')
      return
    }

    setCargandoMatch(true)
    try {
      await crearMatch({
        donacion_id: donacionId,
        solicitud_id: null,
        lugar_acordado: mensaje,
        observaciones: mensaje,
        estado: 'pendiente'
      })
      alert('¡Match creado! El receptor será notificado.')
      setMostrarMatch(false)
      onCrearMatch?.()
    } catch (error) {
      console.error('Error:', error)
      alert('Error al crear match')
    } finally {
      setCargandoMatch(false)
    }
  }

  if (cargando) return <div className="loading">Cargando...</div>
  if (!donacion) return <div className="empty">Donación no encontrada</div>

  const cat = CATEGORIAS[donacion.categoria] || CATEGORIAS.otros
  const estadoInfo = ESTADOS[donacion.estado] || ESTADOS.pendiente
  const isOwner = donacion.usuario_id === usuario?.id

  return (
    <div className="detail-container">
      <button className="btn-volver" onClick={onVolver}>← Volver</button>

      <div className="detail-header">
        <div className="detail-title-row">
          <span className="categoria-badge">{cat.icon} {cat.label}</span>
          <span 
            className="estado-badge"
            style={{ background: estadoInfo.color, color: estadoInfo.text }}
          >
            {estadoInfo.label}
          </span>
        </div>
        <h2>{donacion.titulo}</h2>
      </div>

      <div className="detail-section">
        <h3>Descripción</h3>
        <p className="descripcion-texto">{donacion.descripcion}</p>
      </div>

      <div className="detail-grid">
        <div className="detail-item">
          <label>📦 Cantidad</label>
          <p>{donacion.cantidad}</p>
        </div>

        <div className="detail-item">
          <label>📅 Fecha de creación</label>
          <p>{new Date(donacion.created_at).toLocaleDateString('es-CO')}</p>
        </div>

        {donacion.usuarios && (
          <div className="detail-item">
            <label>👤 Donante</label>
            <p>{donacion.usuarios.nombre}</p>
          </div>
        )}
      </div>

      {!isOwner && donacion.estado === 'disponible' && !esReceptor && (
        <div className="detail-actions">
          <button 
            className="btn-primary"
            onClick={() => setMostrarMatch(!mostrarMatch)}
          >
            🤝 Ofrecer Ayuda
          </button>
        </div>
      )}

      {mostrarMatch && (
        <div className="match-form">
          <h3>Coordinar Ayuda</h3>
          <textarea
            placeholder="Escribe dónde puedes entregar, tu contacto, disponibilidad..."
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            rows={4}
          />
          <button 
            className="btn-primary"
            onClick={handleCrearMatch}
            disabled={cargandoMatch}
          >
            {cargandoMatch ? 'Enviando...' : 'Confirmar Ayuda'}
          </button>
        </div>
      )}

      {isOwner && (
        <div className="owner-info">
          <p>📌 Esta es tu donación</p>
        </div>
      )}
    </div>
  )
}

async function obtenerDonacionPorId(id) {
  const { supabase } = await import('../../lib/supabase')
  const { data, error } = await supabase
    .from('donaciones')
    .select('*, usuarios(nombre)')
    .eq('id', id)
    .single()
  if (error) { console.error('Error:', error); return null }
  return data
}

async function crearMatch(match) {
  const { supabase } = await import('../../lib/supabase')
  const { data, error } = await supabase.from('matches').insert([match]).select().single()
  if (error) { console.error('Error:', error); throw error }
  return data
}