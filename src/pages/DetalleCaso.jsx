import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import './DetalleCaso.css'

export default function DetalleCaso() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { usuario, perfil } = useAuth()
  const [caso, setCaso] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    cargarCaso()
  }, [id])

  async function cargarCaso() {
    setCargando(true)
    const { data } = await supabase
      .from('solicitudes')
      .select('*, usuarios(nombre, email)')
      .eq('id', id)
      .single()
    setCaso(data)
    setCargando(false)
  }

  async function handleContactar() {
    if (!mensaje.trim()) {
      alert('Escribe un mensaje')
      return
    }
    setEnviando(true)
    
    // Create chat message or match
    await supabase.from('matches').insert([{
      solicitud_id: id,
      donacion_id: null,
      lugar_acordado: mensaje,
      observaciones: mensaje,
      estado: 'pendiente'
    }])
    
    alert('¡Mensaje enviado! El solicitante será notificado.')
    navigate('/chat')
    setEnviando(false)
  }

  if (cargando) return <div className="loading">Cargando...</div>
  if (!caso) return <div className="loading">Caso no encontrado</div>

  const esMiCaso = caso.usuario_id === usuario?.id
  const esReceptor = perfil?.tipo_usuario === 'receptor'

  return (
    <div className="detalle-caso-page">
      <div className="detalle-container">
        <button className="btn-volver" onClick={() => navigate(-1)}>
          ← Volver
        </button>

        <div className="detalle-header">
          <span className="categoria-badge">{caso.categoria}</span>
          <h1>{caso.titulo || caso.descripcion?.substring(0, 50)}</h1>
        </div>

        <div className="detalle-meta">
          <span>📍 {caso.ubicacion}</span>
          <span>📅 {new Date(caso.created_at).toLocaleDateString()}</span>
          <span className="urgencia">⚠️ Nivel: {caso.nivel_necesidad}/10</span>
        </div>

        <div className="detalle-section">
          <h2>Descripción</h2>
          <p>{caso.descripcion}</p>
        </div>

        {caso.tiene_hijos || caso.es_adulto_mayor && (
          <div className="detalle-tags">
            {caso.tiene_hijos && <span className="tag">👶 Tiene hijos a cargo</span>}
            {caso.es_adulto_mayor && <span className="tag">👴 Adulto mayor</span>}
          </div>
        )}

        {!esMiCaso && (
          <div className="detalle-contacto">
            <h2>Contactar al Solicitante</h2>
            <textarea
              placeholder="Escribe un mensaje explicando cómo puedes ayudar..."
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              rows={4}
            />
            <div className="contacto-actions">
              <button 
                className="btn btn-primary" 
                onClick={handleContactar}
                disabled={enviando}
              >
                {enviando ? 'Enviando...' : '💬 Contactar'}
              </button>
              <button className="btn btn-secondary">
                ❤️ Ofrecer Ayuda
              </button>
            </div>
          </div>
        )}

        {esMiCaso && (
          <div className="mi-caso-aviso">
            <span>📌</span>
            <p>Este es tu caso. Puedes actualizarlo o eliminarlo desde tu dashboard.</p>
          </div>
        )}
      </div>
    </div>
  )
}