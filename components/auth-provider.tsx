"use client"

import * as React from "react"

export type AuthUser = {
  id: string
  name: string
  email: string
  bloodGroup: string
}

type AuthContextValue = {
  /** The signed-in user, or `null` when signed out. */
  user: AuthUser | null
  isAuthenticated: boolean
  login: (user?: AuthUser) => void
  logout: () => void
}

const STORAGE_KEY = "blood-bridge.auth-user"

/** Placeholder account used until a real auth backend is wired up. */
const DEMO_USER: AuthUser = {
  id: "user_demo",
  name: "Ayesha Rahman",
  email: "ayesha.rahman@example.com",
  bloodGroup: "O+",
}

/**
 * The session lives in a tiny external store (mirrored to `localStorage`) so
 * the provider can read it with `useSyncExternalStore` instead of state + effect.
 */
let currentUser: AuthUser | null = null
let hydrated = false
const listeners = new Set<() => void>()

function readStoredUser(): AuthUser | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored ? (JSON.parse(stored) as AuthUser) : null
  } catch {
    return null
  }
}

function persist(user: AuthUser | null) {
  currentUser = user
  try {
    if (user) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Storage may be unavailable (private mode, blocked cookies, ...).
  }
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    // Another tab signed in or out.
    if (event.key === STORAGE_KEY || event.key === null) {
      currentUser = readStoredUser()
      listener()
    }
  }

  window.addEventListener("storage", onStorage)
  listeners.add(listener)
  return () => {
    window.removeEventListener("storage", onStorage)
    listeners.delete(listener)
  }
}

function getSnapshot(): AuthUser | null {
  // Read `localStorage` once, on the client, after hydration.
  if (!hydrated && typeof window !== "undefined") {
    hydrated = true
    currentUser = readStoredUser()
  }
  return currentUser
}

const getServerSnapshot = () => null

const AuthContext = React.createContext<AuthContextValue | null>(null)

/**
 * Mock auth session so the UI can be built before the API exists.
 * Replace `login` / `logout` with real calls to your auth backend later.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const user = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )

  const login = React.useCallback((next: AuthUser = DEMO_USER) => {
    persist(next)
  }, [])

  const logout = React.useCallback(() => {
    persist(null)
  }, [])

  const value = React.useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: user !== null, login, logout }),
    [user, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an <AuthProvider>")
  }
  return context
}
