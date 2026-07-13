import type { User } from '@/types/user'

export const AUTH_COOKIE_NAME = 'airclaim-auth'
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

export function serializeAuthUser(user: User): string {
  return encodeURIComponent(JSON.stringify(user))
}

export function parseAuthUser(value: string | undefined): User | null {
  if (!value) return null

  try {
    const parsed = JSON.parse(decodeURIComponent(value)) as User
    if (!parsed?.id || !parsed?.email || !parsed?.role) return null
    return parsed
  } catch {
    return null
  }
}

export function setAuthCookie(user: User): void {
  if (typeof document === 'undefined') return
  document.cookie = `${AUTH_COOKIE_NAME}=${serializeAuthUser(user)}; path=/; max-age=${AUTH_COOKIE_MAX_AGE}; SameSite=Lax`
}

export function clearAuthCookie(): void {
  if (typeof document === 'undefined') return
  document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`
}
