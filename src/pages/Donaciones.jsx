import { useEffect, useState } from 'react'
import { listarDonaciones, crearDonacion } from '../lib/api'

export default function Donaciones() {
  const [donaciones, setDonaciones] = useState([])
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')

  useEffect(() => {
    cargarDonaciones()
  }, [])

  async function cargarDonaciones() {
    const data = await listarDonaciones()
    setDonaciones(data)
  }

  async function handleSubmit(e) {
    e.preventDefault()

    await crearDonacion({
      titulo,
      descripcion,
      tipo: 'ropa',
      cantidad: 1,
      estado: 'disponible'
    })

    setTitulo('')
    setDescripcion('')
    cargarDonaciones()
  }

  return (
    <div>
      <h1>Donaciones</h1>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Título"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
        />
        <br />

        <input
          placeholder="Descripción"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />
        <br />

        <button type="submit">Donar</button>
      </form>

      <h2>Lista</h2>

      {donaciones.map(d => (
        <div key={d.id}>
          <h3>{d.titulo}</h3>
          <p>{d.descripcion}</p>
        </div>
      ))}
    </div>
  )
}