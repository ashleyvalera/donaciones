import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { obtenerPerfilUsuario, crearPerfilUsuario } from '../lib/api'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    async function verificarAuth() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          setUsuario(user)
          const { data } = await supabase.from('usuarios').select('*').eq('id', user.id).single()
          setPerfil(data)
        }
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setCargando(false)
      }
    }

    verificarAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUsuario(session.user)
        const { data } = await supabase.from('usuarios').select('*').eq('id', session.user.id).single()
        setPerfil(data)
      } else {
        setUsuario(null)
        setPerfil(null)
      }
      setCargando(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }

  async function registro(email, password, nombre, tipo_usuario) {
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password, 
      options: { data: { nombre, tipo_usuario } } 
    })
    if (error) throw error
    if (data.user) {
      await crearPerfilUsuario(data.user.id, nombre, email, tipo_usuario)
    }
    return data
  }

  async function logout() {
    await supabase.auth.signOut()
    setUsuario(null)
    setPerfil(null)
  }

  return (
    <AuthContext.Provider value={{
      usuario,
      perfil,
      cargando,
      login,
      registro,
      logout,
      esDonante: perfil?.tipo_usuario === 'donante',
      esSolicitante: perfil?.tipo_usuario === 'solicitante'
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return context
}