export interface User {
  id: string
  email: string
  role: UserRole
  fullName?: string
}

export type UserRole = 'client' | 'operator' | 'admin'
