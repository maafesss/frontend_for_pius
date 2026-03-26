import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type UserRole = 'buyer' | 'seller'

interface AuthState {
  isAuthenticated: boolean
  role: UserRole | null
}

const initialState: AuthState = {
  isAuthenticated: false,
  role: null,
}

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<UserRole | undefined>) => {
      state.isAuthenticated = true
      state.role = action.payload ?? 'buyer'
    },
    logout: (state) => {
      state.isAuthenticated = false
      state.role = null
    },
  },
})

export const { login, logout } = authSlice.actions
export const authReducer = authSlice.reducer
