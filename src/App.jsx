import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { useEffect } from 'react'
import Landing from './pages/Landing'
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
import './index.css'

function ProtectedRoute({ children, requireAdmin = false }) {
  const { usuario, perfil, cargando } = useAuth()
  
  if (cargando) {
    return <div className="loading-screen"><div className="spinner"></div><p>Cargando DonaConexión...</p></div>
  }
  
  if (!usuario) {
    return <Navigate to="/login" />
  }
  
  return children
}

function DashboardRedirect() {
  const { perfil, cargando } = useAuth()
  const navigate = useNavigate()
  
  useEffect(() => {
    if (!cargando && perfil) {
      if (perfil.tipo_usuario === 'donante' || perfil.tipo_usuario === 'donador') {
        navigate('/donador', { replace: true })
      } else if (perfil.tipo_usuario === 'admin') {
        navigate('/admin', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    }
  }, [cargando, perfil, navigate])
  
  if (cargando || !perfil) {
    return <div className="loading-screen"><div className="spinner"></div><p>Redirigiendo...</p></div>
  }
  
  return null
}

function DefaultRoute() {
  const { usuario, perfil, cargando } = useAuth()
  const navigate = useNavigate()
  
  useEffect(() => {
    if (!cargando) {
      if (!usuario) {
        navigate('/seleccionar-tipo', { replace: true })
      } else if (perfil) {
        switch (perfil.tipo_usuario) {
          case 'donante':
          case 'donador':
            navigate('/donador', { replace: true })
            break
          case 'admin':
            navigate('/admin', { replace: true })
            break
          default:
            navigate('/dashboard', { replace: true })
        }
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
      <AuthProvider>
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
            <ProtectedRoute>
              <AdminPanel />
            </ProtectedRoute>
          } />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}