/**
 * Mock authentication layer — swap this module for Supabase auth when backend is ready.
 * @see https://supabase.com/docs/guides/auth
 */
'use client'

import { useCallback, useSyncExternalStore } from 'react'

import {
  AUTH_COOKIE_NAME,
  clearAuthCookie,
  parseAuthUser,
  setAuthCookie,
} from '@/lib/auth-cookie'
import type { User, UserRole } from '@/types/user'

export interface DemoCredentials {
  email: string
  password: string
}

export const DEMO_CLIENT: DemoCredentials = {
  email: 'client@demo.com',
  password: 'demo',
}

export const DEMO_OPERATOR: DemoCredentials = {
  email: 'ops@demo.com',
  password: 'demo',
}

const DEMO_USERS: Record<
  string,
  { password: string; user: User }
> = {
  [DEMO_CLIENT.email]: {
    password: DEMO_CLIENT.password,
    user: {
      id: 'client-1',
      email: DEMO_CLIENT.email,
      role: 'client',
      fullName: 'Demo Client',
    },
  },
  [DEMO_OPERATOR.email]: {
    password: DEMO_OPERATOR.password,
    user: {
      id: 'ops-1',
      email: DEMO_OPERATOR.email,
      role: 'operator',
      fullName: 'Demo Operator',
    },
  },
}

const listeners = new Set<() => void>()

function readUserFromCookie(): User | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${AUTH_COOKIE_NAME}=`))
  const value = match?.split('=').slice(1).join('=')
  return parseAuthUser(value)
}

let currentUser: User | null =
  typeof document !== 'undefined' ? readUserFromCookie() : null

function notify(): void {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot(): User | null {
  return currentUser
}

export function getCurrentUser(): User | null {
  return currentUser
}

export function signIn(email: string, password: string): User {
  const entry = DEMO_USERS[email.toLowerCase().trim()]
  if (!entry || entry.password !== password) {
    throw new Error('Invalid email or password')
  }

  currentUser = entry.user
  setAuthCookie(entry.user)
  notify()
  return entry.user
}

export function signUp(
  email: string,
  password: string,
  fullName: string,
  role: UserRole = 'client',
): User {
  if (password.length < 4) {
    throw new Error('Password must be at least 4 characters')
  }

  const user: User = {
    id: `user-${Date.now()}`,
    email: email.toLowerCase().trim(),
    role,
    fullName: fullName.trim() || email.split('@')[0],
  }

  currentUser = user
  setAuthCookie(user)
  notify()
  return user
}

export function signOut(): void {
  currentUser = null
  clearAuthCookie()
  notify()
}

export function switchDemoRole(role: UserRole): User {
  const user =
    role === 'operator' ? DEMO_USERS[DEMO_OPERATOR.email].user : DEMO_USERS[DEMO_CLIENT.email].user
  currentUser = user
  setAuthCookie(user)
  notify()
  return user
}

export function requestPasswordReset(email: string): void {
  void email
  // Mock — no email sent. Backend will wire Supabase reset flow.
}

export function useCurrentUser() {
  const user = useSyncExternalStore(subscribe, getSnapshot, () => null)

  const signInUser = useCallback((email: string, password: string) => {
    return signIn(email, password)
  }, [])

  const signUpUser = useCallback(
    (email: string, password: string, fullName: string, role?: UserRole) => {
      return signUp(email, password, fullName, role)
    },
    [],
  )

  const signOutUser = useCallback(() => {
    signOut()
  }, [])

  const switchRole = useCallback((role: UserRole) => {
    return switchDemoRole(role)
  }, [])

  return {
    user,
    signIn: signInUser,
    signUp: signUpUser,
    signOut: signOutUser,
    switchRole,
  }
}
