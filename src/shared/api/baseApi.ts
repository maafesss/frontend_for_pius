import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react'
import { logout } from '@app/store/slices/authSlice'

/** База API шлюза (Controller). В Docker задаётся VITE_API_URL. */
const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8085'

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('token')
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    return headers
  },
})

const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions)
  if (result.error?.status === 401) {
    localStorage.removeItem('token')
    api.dispatch(logout())
  }
  return result
}

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  endpoints: () => ({}),
  tagTypes: [
    'Catalog',
    'SellerCatalog',
    'MeProfile',
    'MeAddresses',
    'SellerOrders',
    'SellerStats',
    'BuyerOrders',
  ],
})
