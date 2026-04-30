import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import './Chat.css'

export default function Chat() {
  const { usuario, perfil, cargando: authCargando } = useAuth()
  const [conversaciones, setConversaciones] = useState([])
  const [mensajes, setMensajes] = useState([])
  const [mensajeNuevo, setMensajeNuevo] = useState('')
  const [chatActivo, setChatActivo] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)
  const cleanupRef = useRef(null)

  // Cargar conversaciones cuando el usuario esté listo
  useEffect(() => {
    if (usuario?.id && !authCargando) {
      cargarConversaciones()
    }
    
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current()
      }
    }
  }, [usuario?.id, authCargando])

  // Cargar mensajes cuando cambia el chat activo
  useEffect(() => {
    if (chatActivo?.id) {
      cargarMensajes(chatActivo.id)
      suscribirMensajes(chatActivo.id)
    }
    
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current()
        cleanupRef.current = null
      }
    }
  }, [chatActivo?.id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes])

  async function cargarConversaciones() {
    try {
      setCargando(true)
      setError(null)

      if (!usuario?.id) {
        setCargando(false)
        return
      }

      const { data: convs, error: errorConv } = await supabase
        .from('conversations')
        .select('*')
        .or(`participant1.eq.${usuario.id},participant2.eq.${usuario.id})`)
        .order('updated_at', { ascending: false })
        .limit(20)

      if (errorConv) {
        setError(errorConv.message)
        setCargando(false)
        return
      }

      if (!convs || convs.length === 0) {
        setConversaciones([])
        setCargando(false)
        return
      }

      // Cargar información de los otros usuarios
      const conversacionesConInfo = await Promise.all(
        convs.map(async (conv) => {
          const otroUserId = conv.participant1 === usuario.id ? conv.participant2 : conv.participant1
          
          if (!otroUserId) return { ...conv, otroUsuario: { nombre: 'Usuario Desconocido' }, otroUserId }

          const { data: usuarioData } = await supabase
            .from('usuarios')
            .select('nombre, email')
            .eq('id', otroUserId)
            .single()

          return {
            ...conv,
            otroUsuario: usuarioData || { nombre: 'Usuario' },
            otroUserId
          }
        })
      )

      setConversaciones(conversacionesConInfo.filter(c => c.otroUserId))
    } catch (err) {
      console.error('Error cargando conversaciones:', err)
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  async function cargarMensajes(conversationId) {
    try {
      const { data: msgs, error: errorMsg } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })

      if (errorMsg) {
        console.error('Error cargando mensajes:', errorMsg)
        return
      }
      
      setMensajes(msgs || [])
    } catch (err) {
      console.error('Error cargando mensajes:', err)
    }
  }

  function suscribirMensajes(conversationId) {
    const canal = supabase
      .channel(`chat:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          setMensajes((prev) => [...prev, payload.new])
        }
      )
      .subscribe()

    cleanupRef.current = () => {
      supabase.removeChannel(canal)
    }
  }

  async function handleEnviar(e) {
    e.preventDefault()
    if (!mensajeNuevo.trim() || !chatActivo || !usuario?.id) return

    const texto = mensajeNuevo.trim()

    try {
      const { error: errorInsert } = await supabase.from('messages').insert({
        conversation_id: chatActivo.id,
        sender_id: usuario.id,
        text: texto
      })

      if (errorInsert) throw errorInsert

      await supabase
        .from('conversations')
        .update({
          last_message: texto,
          last_message_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', chatActivo.id)

      setMensajeNuevo('')
    } catch (err) {
      console.error('Error enviando mensaje:', err)
    }
  }

  function selectChat(conv) {
    setChatActivo(conv)
    setMensajes([])
  }

  function formatTime(date) {
    if (!date) return ''
    const d = new Date(date)
    const now = new Date()
    const diff = now - d
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } else if (days === 1) {
      return 'Ayer'
    } else if (days < 7) {
      return d.toLocaleDateString([], { weekday: 'short' })
    } else {
      return d.toLocaleDateString([], { day: 'numeric', month: 'short' })
    }
  }

  // Estado de carga de auth
  if (authCargando) {
    return (
      <div className="chat-page">
        <div className="chat-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Cargando...</p>
          </div>
        </div>
      </div>
    )
  }

  // Si no hay usuario, mostrar mensaje
  if (!usuario) {
    return (
      <div className="chat-page">
        <div className="chat-container">
          <div className="empty-state">
            <span>💬</span>
            <p>Debes iniciar sesión para ver tus mensajes</p>
            <Link to="/login" className="btn btn-primary">Iniciar Sesión</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-page">
      <div className="chat-container">
        <aside className="chat-sidebar">
          <div className="sidebar-header">
            <h2>Mensajes</h2>
            <Link to="/dashboard" className="back-link">← Volver</Link>
          </div>

          {cargando ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Cargando conversaciones...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <p>Error: {error}</p>
              <button onClick={cargarConversaciones}>Reintentar</button>
            </div>
          ) : conversaciones.length === 0 ? (
            <div className="empty-state">
              <span>💬</span>
              <p>No tienes conversaciones aún</p>
              <p className="hint">Haz match con alguien para chatear</p>
            </div>
          ) : (
            <div className="conversations-list">
              {conversaciones.map((conv) => (
                <div
                  key={conv.id}
                  className={`conversation-item ${chatActivo?.id === conv.id ? 'active' : ''}`}
                  onClick={() => selectChat(conv)}
                >
                  <div className="conv-avatar">
                    {conv.otroUsuario?.nombre?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                  <div className="conv-info">
                    <div className="conv-top">
                      <span className="conv-name">
                        {conv.otroUsuario?.nombre || 'Usuario'}
                      </span>
                      <span className="conv-time">
                        {formatTime(conv.last_message_at)}
                      </span>
                    </div>
                    <div className="conv-preview">
                      {conv.last_message || 'Sin mensajes'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>

        <main className="chat-main">
          {chatActivo ? (
            <>
              <div className="chat-header">
                <div className="chat-header-info">
                  <div className="chat-avatar">
                    {chatActivo.otroUsuario?.nombre?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <h3>{chatActivo.otroUsuario?.nombre || 'Usuario'}</h3>
                    <p>{chatActivo.otroUsuario?.email || ''}</p>
                  </div>
                </div>
              </div>

              <div className="messages-area">
                {mensajes.length === 0 ? (
                  <div className="no-messages">
                    <span>💬</span>
                    <p>¡Hola! Escribe el primer mensaje</p>
                  </div>
                ) : (
                  mensajes.map((msg) => (
                    <div
                      key={msg.id}
                      className={`message ${msg.sender_id === usuario.id ? 'sent' : 'received'}`}
                    >
                      <div className="message-bubble">
                        <div className="message-text">{msg.text}</div>
                        <div className="message-time">
                          {new Date(msg.created_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="chat-input" onSubmit={handleEnviar}>
                <input
                  type="text"
                  placeholder="Escribe un mensaje..."
                  value={mensajeNuevo}
                  onChange={(e) => setMensajeNuevo(e.target.value)}
                  disabled={!usuario}
                />
                <button
                  type="submit"
                  disabled={!mensajeNuevo.trim() || !usuario}
                >
                  ➤
                </button>
              </form>
            </>
          ) : (
            <div className="no-chat-selected">
              <span>💬</span>
              <h3>Selecciona una conversación</h3>
              <p>Haz clic en una conversación de la lista para comenzar a chatear</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}