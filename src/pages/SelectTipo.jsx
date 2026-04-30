import { useNavigate, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { normalizeTipoUsuario } from '../lib/auth'
import './SelectTipo.css'

export default function SelectTipo() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const tipoDefault = normalizeTipoUsuario(searchParams.get('tipo') || '')
  
  const [seleccion, setSeleccion] = useState(tipoDefault)

  function handleContinuar() {
    if (seleccion === 'receptor') {
      navigate('/registro?tipo=receptor')
    } else if (seleccion === 'donante') {
      navigate('/registro?tipo=donante')
    }
  }

  return (
    <div className="select-tipo">
      <div className="select-container">
        <h1>¿Cómo quieres participar en DonaConexión?</h1>
        <p>Selecciona cómo quieres ayudar o cómo podemos ayudarte</p>

        <div className="tipos-grid">
          <div 
            className={`tipo-card ${seleccion === 'receptor' ? 'selected' : ''}`}
            onClick={() => setSeleccion('receptor')}
          >
            <div className="tipo-icon">🆘</div>
            <h2>Necesito Ayuda</h2>
            <p>Estoy pasando por una situación difícil y necesito apoyo de la comunidad</p>
            <ul>
              <li>✓ Publicar solicitudes de ayuda</li>
              <li>✓ Recibir apoyo de donadores</li>
              <li>✓ Chatear con potenciales帮助</li>
              <li>✓ Actualizar mi estado</li>
            </ul>
          </div>

          <div 
            className={`tipo-card ${seleccion === 'donante' ? 'selected' : ''}`}
            onClick={() => setSeleccion('donante')}
          >
            <div className="tipo-icon">💚</div>
            <h2>Quiero Donar / Ayudar</h2>
            <p>Quiero contribuir con personas que están pasando por situaciones difíciles</p>
            <ul>
              <li>✓ Ver casos que necesitan ayuda</li>
              <li>✓ Ofrecer ayuda o donaciones</li>
              <li>✓ Chatear con solicitantes</li>
              <li>✓ Seguir mis donaciones</li>
            </ul>
          </div>
        </div>

        <button 
          className="btn-continuar"
          onClick={handleContinuar}
          disabled={!seleccion}
        >
          Continuar →
        </button>

        <p className="login-link">
          ¿Ya tienes cuenta? <a href="/login">Iniciar Sesión</a>
        </p>
      </div>
    </div>
  )
}
