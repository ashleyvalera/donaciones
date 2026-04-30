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
  const [perfilCargando, setPerfilCargando] = useState(false)
  const [error, setError] = useState(null)
  
  const mountedRef = useRef(true)
  const perfilPromiseRef = useRef(null)

  const resetAuthState = useCallback(() => {
    if (!mountedRef.current) return

    setUsuario(null)
    setPerfil(null)
    setPerfilCargando(false)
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
        setPerfilCargando(false)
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

  const fetchPerfil = useCallback(async (userId) => {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', userId)
      .maybeSingle()

    if (error) {
      throw error
    }

    return data
  }, [])

  const ensurePerfil = useCallback(async (user, metadata = {}) => {
    if (!user?.id) {
      throw new Error('No se encontró el usuario autenticado')
    }

    if (perfilPromiseRef.current?.userId === user.id) {
      return perfilPromiseRef.current.promise
    }

    const promise = (async () => {
      if (mountedRef.current) {
        setPerfilCargando(true)
      }

      try {
        let perfilActual = await fetchPerfil(user.id)

        if (!perfilActual) {
          const nombreTemp = metadata.nombre || metadata.full_name || (user.email ? user.email.split('@')[0] : 'Usuario')
          const tipoUsuario = normalizeTipoUsuario(metadata.tipo_usuario || metadata.role || 'receptor')

          const { error: errorCreate } = await supabase
            .from('usuarios')
            .insert({
              id: user.id,
              nombre: nombreTemp,
              correo: user.email || '',
              email: user.email || '',
              tipo_usuario: tipoUsuario,
            })

          if (errorCreate && !String(errorCreate.message || '').toLowerCase().includes('duplicate')) {
            throw errorCreate
          }

          perfilActual = await fetchPerfil(user.id)
        }

        if (!perfilActual) {
          throw new Error('No pudimos crear tu perfil. Intenta nuevamente.')
        }

        if (mountedRef.current) {
          setPerfil(perfilActual)
          setError(null)
        }

        return perfilActual
      } catch (err) {
        const message = err?.message || 'No pudimos preparar tu perfil. Intenta nuevamente.'

        if (mountedRef.current) {
          setPerfil(null)
          setError(message)
        }

        throw new Error(message, { cause: err })
      } finally {
        if (mountedRef.current) {
          setPerfilCargando(false)
        }

        if (perfilPromiseRef.current?.userId === user.id) {
          perfilPromiseRef.current = null
        }
      }
    })()

    perfilPromiseRef.current = { userId: user.id, promise }

    return promise
  }, [fetchPerfil])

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
      await ensurePerfil(session.user, session.user.user_metadata)
      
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
  }, [clearBrokenSession, ensurePerfil, resetAuthState])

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

      try {
        await ensurePerfil(data.user, data.user.user_metadata)
      } catch (err) {
        await clearBrokenSession('No pudimos cargar tu perfil. Inicia sesión nuevamente.')
        throw err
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
      
      if (!data?.user) {
        throw new Error('No se pudo completar el registro')
      }

      await ensurePerfil(data.user, {
        nombre,
        tipo_usuario: tipoNormalizado,
      })
      
      return data
    } catch (err) {
      await clearBrokenSession()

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
      perfilCargando,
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
