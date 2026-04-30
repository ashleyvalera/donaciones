export function normalizeTipoUsuario(tipoUsuario) {
  if (!tipoUsuario) return 'receptor'

  const normalized = String(tipoUsuario).toLowerCase()

  if (normalized === 'donador') return 'donante'
  if (normalized === 'solicitante') return 'receptor'

  return normalized
}

export function isDonanteTipoUsuario(tipoUsuario) {
  return normalizeTipoUsuario(tipoUsuario) === 'donante'
}

export function isAdminTipoUsuario(tipoUsuario) {
  return normalizeTipoUsuario(tipoUsuario) === 'admin'
}

export function getDashboardRoute(tipoUsuario) {
  if (isAdminTipoUsuario(tipoUsuario)) {
    return '/admin'
  }

  return isDonanteTipoUsuario(tipoUsuario) ? '/donador' : '/dashboard'
}
