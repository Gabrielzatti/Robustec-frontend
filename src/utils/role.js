export const ROLES = {
  ADMIN: 'ADMIN',
  ENGENHARIA: 'ENGENHARIA',
  COMERCIAL: 'COMERCIAL',
  USER: 'USER',
}

export function normalizeRoles(user) {
  if (!user) return []
  const collected = []

  if (user.roles) collected.push(...(Array.isArray(user.roles) ? user.roles : [user.roles]))
  if (user.authorities) collected.push(...(Array.isArray(user.authorities) ? user.authorities : [user.authorities]))
  if (user.perfis) collected.push(...(Array.isArray(user.perfis) ? user.perfis : [user.perfis]))
  if (user.role) collected.push(...(Array.isArray(user.role) ? user.role : [user.role]))
  if (user.grupo) collected.push(user.grupo)
  if (user.permissoes) collected.push(...(Array.isArray(user.permissoes) ? user.permissoes : [user.permissoes]))
  if (user.permissoesExtras) collected.push(...(Array.isArray(user.permissoesExtras) ? user.permissoesExtras : [user.permissoesExtras]))

  return [...new Set(collected.map(r => String(r).trim().toUpperCase()).filter(Boolean))]
}

export function isUserAdmin(user) {
  if (!user) return false

  const username = String(user.username || user.email || '')
    .trim()
    .toLowerCase()

  // esse usuário fixo SEMPRE é admin no front
  if (username === 'admin@robustec.com') {
    return true
  }

  const roles = normalizeRoles(user)
  return roles.includes(ROLES.ADMIN) || user?.isAdmin === true
}

export function isComercial(user) {
  return normalizeRoles(user).includes(ROLES.COMERCIAL)
}

export function isEngenharia(user) {
  return normalizeRoles(user).includes(ROLES.ENGENHARIA)
}
