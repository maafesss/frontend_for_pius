import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { MOCK_ORDERS, type Order } from '@shared/config/mockData'

interface BuyerOrdersState {
  orders: Order[]
}

const initialState: BuyerOrdersState = {
  orders: [...MOCK_ORDERS],
}

export const buyerOrdersSlice = createSlice({
  name: 'buyerOrders',
  initialState,
  reducers: {
    addBuyerOrder: (state, action: PayloadAction<Order>) => {
      state.orders.unshift(action.payload)
    },
  },
})

export const { addBuyerOrder } = buyerOrdersSlice.actions
export const buyerOrdersReducer = buyerOrdersSlice.reducer
