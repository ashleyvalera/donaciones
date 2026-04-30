import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from './context/useAuth'
import { useEffect } from 'react'
import SelectTipo from './pages/SelectTipo'
import Registro from './pages/Registro'
import Login from './pages/Login'
import DashboardReceptor from './pages/DashboardReceptor'
import DashboardDonador from './pages/DashboardDonador'
import NuevoCaso from './pages/NuevoCaso'
import DetalleCaso from './pages/DetalleCaso'
import Chat from './pages/Chat'
import Perfil from './pages/Perfil'
import AdminPanel from './pages/AdminPanel'
import { getDashboardRoute, isAdminTipoUsuario } from './lib/auth'
import './index.css'

function ProtectedRoute({ children, requireAdmin = false }) {
  const { usuario, perfil, cargando, perfilCargando, error, logout } = useAuth()
  
  if (cargando || perfilCargando) {
    return <div className="loading-screen"><div className="spinner"></div><p>Cargando DonaConexión...</p></div>
  }
  
  if (!usuario) {
    return <Navigate to="/login" />
  }

  if (!perfil) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>{error || 'No pudimos cargar tu perfil.'}</p>
        <button type="button" className="btn-submit" onClick={logout}>Volver a iniciar sesión</button>
      </div>
    )
  }

  if (requireAdmin && !isAdminTipoUsuario(perfil?.tipo_usuario)) {
    return <Navigate to={getDashboardRoute(perfil?.tipo_usuario)} replace />
  }
  
  return children
}

function DefaultRoute() {
  const { usuario, perfil, cargando } = useAuth()
  const navigate = useNavigate()
  
  useEffect(() => {
    if (!cargando) {
      if (!usuario) {
        navigate('/seleccionar-tipo', { replace: true })
      } else if (perfil) {
        navigate(getDashboardRoute(perfil.tipo_usuario), { replace: true })
      }
    }
  }, [cargando, usuario, perfil, navigate])
  
  if (cargando) {
    return <div className="loading-screen"><div className="spinner"></div><p>Cargando DonaConexión...</p></div>
  }
  
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DefaultRoute />} />
        
        <Route path="/seleccionar-tipo" element={<SelectTipo />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardReceptor />
          </ProtectedRoute>
        } />
        <Route path="/donador" element={
          <ProtectedRoute>
            <DashboardDonador />
          </ProtectedRoute>
        } />
        
        <Route path="/nuevo-caso" element={
          <ProtectedRoute>
            <NuevoCaso />
          </ProtectedRoute>
        } />
        
        <Route path="/caso/:id" element={<DetalleCaso />} />
        
        <Route path="/chat" element={
          <ProtectedRoute>
            <Chat />
          </ProtectedRoute>
        } />
        
        <Route path="/perfil" element={
          <ProtectedRoute>
            <Perfil />
          </ProtectedRoute>
        } />
        
        <Route path="/admin" element={
          <ProtectedRoute requireAdmin>
            <AdminPanel />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  )
}
