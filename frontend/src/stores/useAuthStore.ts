import { create } from 'zustand'

const DEMO_USER_ID = 'demo-user-123'

interface AuthState {
  userId: string
  isAuthenticated: boolean
  login: (userId: string) => void
  logout: () => void
}

/**
 * Auth store using Zustand
 * Manages user authentication state
 * Currently uses hardcoded DEMO_USER_ID for development
 */
export const useAuthStore = create<AuthState>((set) => ({
  userId: DEMO_USER_ID,
  isAuthenticated: true,

  login: (userId: string) =>
    set({
      userId,
      isAuthenticated: true,
    }),

  logout: () =>
    set({
      userId: '',
      isAuthenticated: false,
    }),
}))
