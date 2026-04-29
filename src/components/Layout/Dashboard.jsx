import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import Header from './Header'
import Sidebar from './Sidebar'
import DonacionesList from '../Donaciones/DonacionesList'
import DonacionForm from '../Donaciones/DonacionForm'
import SolicitudesList from '../Solicitudes/SolicitudesList'
import SolicitudForm from '../Solicitudes/SolicitudForm'
import MatchesList from '../Matches/MatchesList'
import CasosUrgentes from '../CasosPrioritarios/CasosUrgentes'
import Login from '../Auth/Login'
import Registro from '../Auth/Registro'

export default function Dashboard() {
  const { usuario, cargando } = useAuth()
  const [vistaActual, setVistaActual] = useState('donaciones')
  const [mostrarForm, setMostrarForm] = useState(false)

  if (cargando) {
    return <div className="loading">Cargando...</div>
  }

  if (!usuario) {
    return (
      <div className="auth-page">
        <Login />
      </div>
    )
  }

  function renderVista() {
    switch (vistaActual) {
      case 'donaciones':
        return (
          <div className="vista-panel">
            <div className="vista-header">
              <h2>Mis Donaciones</h2>
              <button onClick={() => setMostrarForm(!mostrarForm)} className="btn-primary">
                {mostrarForm ? 'Ver Lista' : 'Nueva Donacion'}
              </button>
            </div>
            {mostrarForm ? <DonacionForm onGuardar={() => setMostrarForm(false)} /> : <DonacionesList />}
          </div>
        )
      case 'solicitudes':
        return (
          <div className="vista-panel">
            <div className="vista-header">
              <h2>Solicitudes</h2>
              <button onClick={() => setMostrarForm(!mostrarForm)} className="btn-primary">
                {mostrarForm ? 'Ver Lista' : 'Nueva Solicitud'}
              </button>
            </div>
            {mostrarForm ? <SolicitudForm onGuardar={() => setMostrarForm(false)} /> : <SolicitudesList />}
          </div>
        )
      case 'urgentes':
        return (
          <div className="vista-panel">
            <div className="vista-header">
              <h2>Casos Prioritarios</h2>
            </div>
            <CasosUrgentes />
          </div>
        )
      case 'matches':
        return (
          <div className="vista-panel">
            <div className="vista-header">
              <h2>Matches</h2>
            </div>
            <MatchesList />
          </div>
        )
      default:
        return <DonacionesList />
    }
  }

  return (
    <div className="dashboard">
      <Header />
      <div className="dashboard-content">
        <Sidebar vistaActual={vistaActual} setVistaActual={setVistaActual} />
        <main className="dashboard-main">
          {renderVista()}
        </main>
      </div>
    </div>
  )
}