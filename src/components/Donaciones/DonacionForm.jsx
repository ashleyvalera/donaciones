import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { crearDonacion } from '../../lib/api'

export default function DonacionForm({ onGuardar }) {
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [categoria, setCategoria] = useState('bienes')
  const [cantidad, setCantidad] = useState(1)
  const [cargando, setCargando] = useState(false)
  const { usuario } = useAuth()

  async function handleSubmit(e) {
    e.preventDefault()
    setCargando(true)

    try {
      await crearDonacion({
        titulo,
        descripcion,
        categoria,
        cantidad,
        estado: 'disponible',
        usuario_id: usuario?.id
      })
      alert('Donación creada!')
      onGuardar()
    } catch (error) {
      console.error('Error:', error)
      alert('Error al crear donacion')
    } finally {
      setCargando(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form-container">
      <div className="form-group">
        <label>Título</label>
        <input
          type="text"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Ej: Ropa de invierno"
          required
        />
      </div>

      <div className="form-group">
        <label>Descripción</label>
        <textarea
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Describe tu donación..."
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Categoría</label>
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="alimentos">Alimentos</option>
            <option value="dinero">Dinero</option>
            <option value="bienes">Bienes</option>
          </select>
        </div>

        <div className="form-group">
          <label>Cantidad</label>
          <input
            type="number"
            value={cantidad}
            onChange={(e) => setCantidad(Number(e.target.value))}
            min={1}
            required
          />
        </div>
      </div>

      <button type="submit" disabled={cargando} className="btn-primary">
        {cargando ? 'Guardando...' : 'Crear Donación'}
      </button>
    </form>
  )
}