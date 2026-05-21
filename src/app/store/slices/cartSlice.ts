import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface CartItem {
  id: string
  title: string
  description: string
  image: string
  price: number
  /** Числовой id товара на бэкенде (для POST /buy_product/{id}) */
  productId?: number
}

interface CartState {
  items: CartItem[]
  /** id позиций, отмеченных к оплате */
  paymentSelectedIds: string[]
}

const initialState: CartState = {
  items: [],
  paymentSelectedIds: [],
}

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    toggleCartItem: (state, action: PayloadAction<CartItem>) => {
      const idx = state.items.findIndex((i) => i.id === action.payload.id)
      if (idx >= 0) {
        const id = state.items[idx]!.id
        state.items.splice(idx, 1)
        state.paymentSelectedIds = state.paymentSelectedIds.filter(
          (x) => x !== id
        )
      } else {
        state.items.push(action.payload)
        if (!state.paymentSelectedIds.includes(action.payload.id)) {
          state.paymentSelectedIds.push(action.payload.id)
        }
      }
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      const id = action.payload
      state.items = state.items.filter((i) => i.id !== id)
      state.paymentSelectedIds = state.paymentSelectedIds.filter(
        (x) => x !== id
      )
    },
    removeManyFromCart: (state, action: PayloadAction<string[]>) => {
      const drop = new Set(action.payload)
      state.items = state.items.filter((i) => !drop.has(i.id))
      state.paymentSelectedIds = state.paymentSelectedIds.filter(
        (id) => !drop.has(id)
      )
    },
    togglePaymentSelected: (state, action: PayloadAction<string>) => {
      const id = action.payload
      if (!state.items.some((i) => i.id === id)) return
      const i = state.paymentSelectedIds.indexOf(id)
      if (i >= 0) {
        state.paymentSelectedIds.splice(i, 1)
      } else {
        state.paymentSelectedIds.push(id)
      }
    },
    selectAllPayment: (state) => {
      state.paymentSelectedIds = state.items.map((i) => i.id)
    },
    deselectAllPayment: (state) => {
      state.paymentSelectedIds = []
    },
  },
})

export const {
  toggleCartItem,
  removeFromCart,
  removeManyFromCart,
  togglePaymentSelected,
  selectAllPayment,
  deselectAllPayment,
} = cartSlice.actions
export const cartReducer = cartSlice.reducer
