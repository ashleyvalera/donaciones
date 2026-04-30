import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import './NuevoCaso.css'

const PASOS = [
  { id: 1, titulo: 'Información básica' },
  { id: 2, titulo: 'Detalles' },
  { id: 3, titulo: 'Evidencias' },
  { id: 4, titulo: 'Confirmar' }
]

const CATEGORIAS = [
  { id: 'alimentos', icon: '🍞', label: 'Alimentos' },
  { id: 'salud', icon: '💊', label: 'Salud' },
  { id: 'educacion', icon: '📚', label: 'Educación' },
  { id: 'vivienda', icon: '🏠', label: 'Vivienda' },
  { id: 'ropa', icon: '👕', label: 'Ropa' },
  { id: 'dinero', icon: '💰', label: 'Dinero' },
  { id: 'otro', icon: '❓', label: 'Otro' }
]

export default function NuevoCaso() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const [paso, setPaso] = useState(1)
  const [cargando, setCargando] = useState(false)
  const [formData, setFormData] = useState({
    titulo: '',
    categoria: '',
    nivel_necesidad: 5,
    ubicacion: '',
    descripcion: '',
    tipo_ayuda: '',
    tiene_hijos: false,
    es_adulto_mayor: false,
    imagenes: []
  })

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  async function handleSubmit() {
    if (!formData.titulo || !formData.categoria || !formData.ubicacion || !formData.descripcion) {
      alert('Por favor completa todos los campos requeridos')
      return
    }

    if (!usuario?.id) {
      alert('Error: No has iniciado sesión correctamente. Por favor, inicia sesión de nuevo.')
      return
    }

    setCargando(true)
    try {
      console.log('Insertando solicitud con usuario_id:', usuario.id)
      
      const { data, error } = await supabase.from('solicitudes').insert({
        titulo: formData.titulo,
        categoria: formData.categoria,
        nivel_necesidad: formData.nivel_necesidad,
        ubicacion: formData.ubicacion,
        descripcion: formData.descripcion,
        tipo: formData.tipo_ayuda,
        tiene_hijos: formData.tiene_hijos,
        es_adulto_mayor: formData.es_adulto_mayor,
        estado: 'pendiente',
        usuario_id: usuario.id
      }).select()

      if (error) {
        console.error('Error de Supabase:', error)
        throw new Error(error.message || error.details || 'Error al publicar')
      }

      console.log('Solicitud insertada:', data)
      alert('¡Caso publicado exitosamente!')
      navigate('/dashboard')
    } catch (err) {
      console.error('Error completo:', err)
      alert('Error al publicar el caso: ' + (err.message || 'Error desconocido'))
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="nuevo-caso-page">
      <div className="nuevo-caso-container">
        <h1>Publicar Nuevo Caso</h1>
        
        {/* Progress */}
        <div className="progress-bar">
          {PASOS.map((p, i) => (
            <div key={p.id} className={`progress-step ${paso >= p.id ? 'active' : ''}`}>
              <div className="step-number">{p.id}</div>
              <div className="step-label">{p.titulo}</div>
            </div>
          ))}
        </div>

        {/* Paso 1: Información básica */}
        {paso === 1 && (
          <div className="form-section">
            <h2>Información Básica</h2>
            
            <div className="form-group">
              <label>¿Qué tipo de ayuda necesitas? *</label>
              <div className="categorias-grid">
                {CATEGORIAS.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`categoria-btn ${formData.categoria === cat.id ? 'selected' : ''}`}
                    onClick={() => setFormData({...formData, categoria: cat.id})}
                  >
                    <span className="cat-icon">{cat.icon}</span>
                    <span className="cat-label">{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Título corto *</label>
              <input
                type="text"
                name="titulo"
                value={formData.titulo}
                onChange={handleChange}
                placeholder="Ej: Necesito ayuda para comprar medicamentos"
              />
            </div>

            <div className="form-group">
              <label>Ubicación *</label>
              <input
                type="text"
                name="ubicacion"
                value={formData.ubicacion}
                onChange={handleChange}
                placeholder="Ciudad, colonia, barrio..."
              />
            </div>
          </div>
        )}

        {/* Paso 2: Detalles */}
        {paso === 2 && (
          <div className="form-section">
            <h2>Detalles de tu Solicitud</h2>
            
            <div className="form-group">
              <label>Describe tu situación *</label>
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                placeholder="Explica detalladamente qué necesitas y por qué..."
                rows={5}
              />
            </div>

            <div className="form-group">
              <label>¿Qué tipo de ayuda prefieres?</label>
              <select name="tipo_ayuda" value={formData.tipo_ayuda} onChange={handleChange}>
                <option value="">Selecciona una opción</option>
                <option value="donacion">Recibir donación</option>
                <option value="voluntario">Voluntario que ayude</option>
                <option value="ambos">Cualquiera</option>
              </select>
            </div>

            <div className="form-group">
              <label>Nivel de urgencia (1-10): {formData.nivel_necesidad}</label>
              <input
                type="range"
                name="nivel_necesidad"
                value={formData.nivel_necesidad}
                onChange={handleChange}
                min={1}
                max={10}
              />
              <div className="range-labels">
                <span>1 - Puede esperar</span>
                <span>10 - Urgente</span>
              </div>
            </div>

            <div className="form-group checkboxes">
              <label>
                <input
                  type="checkbox"
                  name="tiene_hijos"
                  checked={formData.tiene_hijos}
                  onChange={handleChange}
                />
                Tengo hijos a cargo
              </label>
              <label>
                <input
                  type="checkbox"
                  name="es_adulto_mayor"
                  checked={formData.es_adulto_mayor}
                  onChange={handleChange}
                />
                Soy adulto mayor
              </label>
            </div>
          </div>
        )}

        {/* Paso 3: Evidencias */}
        {paso === 3 && (
          <div className="form-section">
            <h2>Evidencias (Opcional)</h2>
            <p className="section-desc">Sube fotos o documentos que respalden tu solicitud</p>
            
            <div className="upload-area">
              <span className="upload-icon">📷</span>
              <p>Arrastra imágenes aquí o haz clic para seleccionar</p>
              <span className="upload-hint">JPG, PNG hasta 5MB</span>
            </div>
          </div>
        )}

        {/* Paso 4: Confirmar */}
        {paso === 4 && (
          <div className="form-section">
            <h2>Confirmar Publicación</h2>
            
            <div className="resumen">
              <div className="resumen-item">
                <strong>Categoría:</strong> {CATEGORIAS.find(c => c.id === formData.categoria)?.label}
              </div>
              <div className="resumen-item">
                <strong>Título:</strong> {formData.titulo}
              </div>
              <div className="resumen-item">
                <strong>Ubicación:</strong> {formData.ubicacion}
              </div>
              <div className="resumen-item">
                <strong>Urgencia:</strong> {formData.nivel_necesidad}/10
              </div>
              <div className="resumen-item">
                <strong>Descripción:</strong>
                <p>{formData.descripcion}</p>
              </div>
            </div>

            <div className="aviso">
              <span>⚠️</span>
              <p>Tu caso será revisado por un administrador antes de ser publicado. Una vez aprobado, estará visible para donadores y voluntarios.</p>
            </div>
          </div>
        )}

        {/* Botones de navegación */}
        <div className="form-actions">
          {paso > 1 && (
            <button className="btn btn-outline" onClick={() => setPaso(paso - 1)}>
              Atrás
            </button>
          )}
          
          {paso < 4 ? (
            <button className="btn btn-primary" onClick={() => setPaso(paso + 1)}>
              Siguiente
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleSubmit} disabled={cargando}>
              {cargando ? 'Publicando...' : 'Publicar Caso'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}