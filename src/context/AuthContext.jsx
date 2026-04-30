import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  
  const mountedRef = useRef(true)
  const initCompleteRef = useRef(false)

  async function cargarPerfil(userId, userEmail) {
    if (!mountedRef.current || !userId) return
    
    try {
      const { data, error: errorPerfil } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', userId)
        .single()
      
      if (!mountedRef.current) return
      
      if (errorPerfil && errorPerfil.code === 'PGRST116') {
        const nombreTemp = userEmail ? userEmail.split('@')[0] : 'Usuario'
        
        const { data: newPerfil, error: errorCreate } = await supabase
          .from('usuarios')
          .insert({
            id: userId,
            nombre: nombreTemp,
            correo: userEmail || '',
            email: userEmail || '',
            tipo_usuario: 'receptor'
          })
          .select()
          .single()
        
        if (!mountedRef.current) return
        
        if (errorCreate) {
          setError(errorCreate.message)
        } else {
          setPerfil(newPerfil)
          setError(null)
        }
      } else if (errorPerfil) {
        setError(errorPerfil.message)
      } else {
        setPerfil(data || null)
        setError(null)
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err.message)
      }
    }
  }

  useEffect(() => {
    mountedRef.current = true
    setCargando(true)
    setError(null)
    initCompleteRef.current = false

    let isCancelled = false

    async function initAuth() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        if (isCancelled || !mountedRef.current) return
        
        if (session?.user) {
          setUsuario(session.user)
          await cargarPerfil(session.user.id, session.user.email)
        }
        
        initCompleteRef.current = true
        setCargando(false)
      } catch (err) {
        if (isCancelled || !mountedRef.current) return
        setError(err.message)
        initCompleteRef.current = true
        setCargando(false)
      }
    }

    initAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mountedRef.current) return
      
      if (event === 'SIGNED_OUT' || !session) {
        setUsuario(null)
        setPerfil(null)
        initCompleteRef.current = false
        setCargando(false)
      } else if (session?.user && !isCancelled) {
        const isSameUser = usuario?.id === session.user.id
        
        setUsuario(session.user)
        
        if (!isSameUser && initCompleteRef.current) {
          await cargarPerfil(session.user.id, session.user.email)
        }
        
        if (initCompleteRef.current) {
          setCargando(false)
        }
      }
    })

    // Timeout de seguridad - 5 segundos maximo
    const timeoutId = setTimeout(() => {
      if (mountedRef.current && !initCompleteRef.current) {
        console.log('Timeout: forzando carga completa')
        setCargando(false)
        initCompleteRef.current = true
      }
    }, 5000)

    return () => {
      isCancelled = true
      mountedRef.current = false
      clearTimeout(timeoutId)
      subscription.unsubscribe()
    }
  }, [])

  async function login(email, password) {
    setError(null)
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ 
        email, 
        password 
      })
      
      if (error) {
        throw error
      }
      
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  async function registro(email, password, nombre, tipo_usuario) {
    setError(null)
    
    try {
      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password, 
        options: { 
          data: { 
            nombre, 
            tipo_usuario 
          } 
        } 
      })
      
      if (error) {
        throw error
      }
      
      if (data?.user) {
        const { error: errorInsert } = await supabase.from('usuarios').insert([{
          id: data.user.id,
          nombre,
          email,
          tipo_usuario: tipo_usuario || 'receptor'
        }])

        if (errorInsert) {
          console.warn('Error al crear perfil:', errorInsert.message)
        }

        setUsuario(data.user)
        setPerfil({
          id: data.user.id,
          nombre,
          email,
          tipo_usuario: tipo_usuario || 'receptor'
        })
      }
      
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  async function logout() {
    try {
      await supabase.auth.signOut()
    } catch (err) {
      console.error('Error en logout:', err)
    } finally {
      setUsuario(null)
      setPerfil(null)
      initCompleteRef.current = false
    }
  }

  async function actualizarPerfil(datos) {
    if (!usuario) return
    
    try {
      const { error } = await supabase
        .from('usuarios')
        .update(datos)
        .eq('id', usuario.id)
      
      if (error) throw error
      
      setPerfil(prev => ({ ...prev, ...datos }))
    } catch (err) {
      console.error('Error al actualizar perfil:', err)
      throw err
    }
  }

  return (
    <AuthContext.Provider value={{
      usuario,
      perfil,
      cargando,
      error,
      login,
      registro,
      logout,
      actualizarPerfil,
      esDonante: perfil?.tipo_usuario === 'donante',
      esReceptor: perfil?.tipo_usuario === 'receptor'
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