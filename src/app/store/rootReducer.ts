import { combineReducers } from '@reduxjs/toolkit'
import { baseApi } from '@shared/api/baseApi'
import { authReducer } from './slices/authSlice'
import { buyerOrdersReducer } from './slices/buyerOrdersSlice'
import { cartReducer } from './slices/cartSlice'

export const rootReducer = combineReducers({
  auth: authReducer,
  buyerOrders: buyerOrdersReducer,
  cart: cartReducer,
  [baseApi.reducerPath]: baseApi.reducer,
})
