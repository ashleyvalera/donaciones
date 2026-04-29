import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { crearSolicitud } from '../../lib/api'

export default function SolicitudForm({ onGuardar }) {
  const [descripcion, setDescripcion] = useState('')
  const [ubicacion, setUbicacion] = useState('')
  const [nivel_necesidad, setNivel_necesidad] = useState(5)
  const [tiene_hijos, setTiene_hijos] = useState(false)
  const [es_adulto_mayor, setEs_adulto_mayor] = useState(false)
  const [cargando, setCargando] = useState(false)
  const { usuario } = useAuth()

  async function handleSubmit(e) {
    e.preventDefault()
    setCargando(true)

    try {
      await crearSolicitud({
        descripcion,
        ubicacion,
        nivel_necesidad,
        tiene_hijos,
        es_adulto_mayor,
        estado: 'pendiente',
        usuario_id: usuario?.id
      })
      alert('Solicitud creada! Se calculó la prioridad automáticamente.')
      onGuardar()
    } catch (error) {
      console.error('Error:', error)
      alert('Error al crear solicitud')
    } finally {
      setCargando(false)
    }
  }

  function calcularPuntajePreview() {
    return (tiene_hijos ? 5 : 0) + (es_adulto_mayor ? 5 : 0) + (nivel_necesidad * 2)
  }

  return (
    <form onSubmit={handleSubmit} className="form-container">
      <div className="form-group">
        <label>Descripción de tu necesidad</label>
        <textarea
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Describe qué necesitas..."
          required
        />
      </div>

      <div className="form-group">
        <label>Ubicación</label>
        <input
          type="text"
          value={ubicacion}
          onChange={(e) => setUbicacion(e.target.value)}
          placeholder="Ciudad, barrio..."
          required
        />
      </div>

      <div className="form-group">
        <label>Nivel de necesidad (1-10)</label>
        <input
          type="range"
          value={nivel_necesidad}
          onChange={(e) => setNivel_necesidad(Number(e.target.value))}
          min={1}
          max={10}
        />
        <span className="range-value">{nivel_necesidad}</span>
      </div>

      <div className="form-group checkboxes">
        <label>
          <input
            type="checkbox"
            checked={tiene_hijos}
            onChange={(e) => setTiene_hijos(e.target.checked)}
          />
          Tengo hijos a cargo
        </label>
        <label>
          <input
            type="checkbox"
            checked={es_adulto_mayor}
            onChange={(e) => setEs_adulto_mayor(e.target.checked)}
          />
          Soy adulto mayor
        </label>
      </div>

      <div className="puntaje-preview">
        Puntaje calculado: <strong>{calcularPuntajePreview()}</strong> puntos
      </div>

      <button type="submit" disabled={cargando} className="btn-primary">
        {cargando ? 'Guardando...' : 'Crear Solicitud'}
      </button>
    </form>
  )
}