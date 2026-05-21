import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type UserRole = 'buyer' | 'seller'
export type AuthStatus = 'unknown' | 'authenticated' | 'guest'

interface AuthState {
  authStatus: AuthStatus
  isAuthenticated: boolean
  role: UserRole | null
}

const initialState: AuthState = {
  authStatus: 'unknown',
  isAuthenticated: false,
  role: null,
}

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<UserRole | undefined>) => {
      state.authStatus = 'authenticated'
      state.isAuthenticated = true
      state.role = action.payload ?? 'buyer'
    },
    logout: (state) => {
      state.authStatus = 'guest'
      state.isAuthenticated = false
      state.role = null
    },
    setAuthGuest: (state) => {
      state.authStatus = 'guest'
      state.isAuthenticated = false
      state.role = null
    },
  },
})

export const { login, logout, setAuthGuest } = authSlice.actions
export const authReducer = authSlice.reducer
