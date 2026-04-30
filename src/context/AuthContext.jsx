import { useState, useEffect, useRef, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { isAdminTipoUsuario, isDonanteTipoUsuario, normalizeTipoUsuario } from '../lib/auth'
import { AuthContext } from './auth-context'

const SESSION_STORAGE_ERROR_PATTERNS = [
  'invalid refresh token',
  'refresh token not found',
  'refresh token has been revoked',
  'session from session_id claim in JWT does not exist',
  'user from sub claim in JWT does not exist',
  'JWT expired',
  'Auth session missing',
  'Invalid Refresh Token',
]

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  
  const mountedRef = useRef(true)

  const resetAuthState = useCallback(() => {
    if (!mountedRef.current) return

    setUsuario(null)
    setPerfil(null)
    setError(null)
    setCargando(false)
  }, [])

  function getSupabaseStorageKeys() {
    try {
      const projectRef = new URL(import.meta.env.VITE_SUPABASE_URL).hostname.split('.')[0]

      return [
        `sb-${projectRef}-auth-token`,
        `sb-${projectRef}-auth-token-code-verifier`,
      ]
    } catch {
      return []
    }
  }

  const purgeSupabaseStorage = useCallback(() => {
    const keys = getSupabaseStorageKeys()

    if (typeof window === 'undefined' || keys.length === 0) return

    for (const key of keys) {
      window.localStorage.removeItem(key)
      window.sessionStorage.removeItem(key)
    }
  }, [])

  function isSessionStorageError(err) {
    const message = err?.message || ''

    return SESSION_STORAGE_ERROR_PATTERNS.some((pattern) => message.includes(pattern))
  }

  const clearBrokenSession = useCallback(async (userMessage = null) => {
    try {
      await supabase.auth.signOut({ scope: 'local' })
    } catch {
      // Si el storage ya está corrupto, hacemos purge manual debajo.
    } finally {
      purgeSupabaseStorage()

      if (mountedRef.current) {
        setUsuario(null)
        setPerfil(null)
        setError(userMessage)
        setCargando(false)
      }
    }
  }, [purgeSupabaseStorage])

  function getAuthErrorMessage(err) {
    const message = err?.message || 'Ocurrió un error de autenticación'

    if (message === 'Invalid login credentials') {
      return 'Correo o contraseña incorrectos'
    }

    if (message.includes('Email not confirmed')) {
      return 'Tu correo aún no ha sido confirmado en Supabase'
    }

    if (message.includes('already registered') || message.includes('already been registered')) {
      return 'Este correo ya está registrado'
    }

    if (message.toLowerCase().includes('rate limit') || message.toLowerCase().includes('over_email_send_rate_limit')) {
      return 'Se alcanzó el límite de intentos. Intenta más tarde'
    }

    return message
  }

  async function cargarPerfil(userId, userEmail, metadata = {}) {
    if (!mountedRef.current || !userId) return
    
    try {
      const { data, error: errorPerfil } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', userId)
        .single()
      
      if (!mountedRef.current) return
      
      if (errorPerfil && errorPerfil.code === 'PGRST116') {
        const nombreTemp = metadata.nombre || metadata.full_name || (userEmail ? userEmail.split('@')[0] : 'Usuario')
        const tipoUsuario = normalizeTipoUsuario(metadata.tipo_usuario || metadata.role || 'receptor')
        
        const { data: newPerfil, error: errorCreate } = await supabase
          .from('usuarios')
          .insert({
            id: userId,
            nombre: nombreTemp,
            correo: userEmail || '',
            email: userEmail || '',
            tipo_usuario: tipoUsuario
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

    let isCancelled = false

    async function applySession(session) {
      if (isCancelled || !mountedRef.current) return

      if (!session?.user) {
        resetAuthState()
        return
      }

      setUsuario(session.user)
      await cargarPerfil(session.user.id, session.user.email, session.user.user_metadata)
      
      if (!isCancelled && mountedRef.current) {
        setCargando(false)
      }
    }

    async function initAuth() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        await applySession(session)
      } catch (err) {
        if (isCancelled || !mountedRef.current) return

        if (isSessionStorageError(err)) {
          await clearBrokenSession('Tu sesión anterior venció. Inicia sesión nuevamente.')
          return
        }

        setError(getAuthErrorMessage(err))
        setCargando(false)
      }
    }

    initAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mountedRef.current || isCancelled) return

      if (event === 'SIGNED_OUT') {
        resetAuthState()
        return
      }

      if (!session?.user) {
        resetAuthState()
        return
      }

      if (event === 'TOKEN_REFRESHED') {
        setUsuario(session.user)
        return
      }

      setCargando(true)

      await applySession(session)
    })

    return () => {
      isCancelled = true
      mountedRef.current = false
      subscription.unsubscribe()
    }
  }, [clearBrokenSession, resetAuthState])

  async function login(email, password) {
    setError(null)
    
    try {
      let { data, error } = await supabase.auth.signInWithPassword({ 
        email, 
        password 
      })

      if (error && isSessionStorageError(error)) {
        await clearBrokenSession()

        const retryResult = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        data = retryResult.data
        error = retryResult.error
      }
      
      if (error) {
        throw error
      }
      
      return data
    } catch (err) {
      const friendlyMessage = getAuthErrorMessage(err)
      setError(friendlyMessage)
      throw new Error(friendlyMessage, { cause: err })
    }
  }

  async function registro(email, password, nombre, tipo_usuario) {
    setError(null)
    
    try {
      const tipoNormalizado = normalizeTipoUsuario(tipo_usuario)

      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password, 
        options: { 
          data: { 
            nombre, 
            tipo_usuario: tipoNormalizado,
          } 
        } 
      })
      
      if (error) {
        throw error
      }
      
      if (data?.user && data?.session) {
        await cargarPerfil(data.user.id, data.user.email, {
          nombre,
          tipo_usuario: tipoNormalizado,
        })
      }
      
      return data
    } catch (err) {
      const friendlyMessage = getAuthErrorMessage(err)
      setError(friendlyMessage)
      throw new Error(friendlyMessage, { cause: err })
    }
  }

  async function logout() {
    try {
      await supabase.auth.signOut()
    } catch (err) {
      console.error('Error en logout:', err)
    } finally {
      purgeSupabaseStorage()
      resetAuthState()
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
      esDonante: isDonanteTipoUsuario(perfil?.tipo_usuario),
      esReceptor: normalizeTipoUsuario(perfil?.tipo_usuario) === 'receptor',
      esAdmin: isAdminTipoUsuario(perfil?.tipo_usuario),
    }}>
      {children}
    </AuthContext.Provider>
  )
}
