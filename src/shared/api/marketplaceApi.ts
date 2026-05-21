import { baseApi } from '@shared/api/baseApi'
import type { ApiProductDto } from '@shared/lib/mapApiProductToCatalog'

export type LoginResponse = {
  token: string
  role: 'USER' | 'SELLER' | 'ADMIN'
}

export type LoginBody = {
  username: string
  password: string
}

/** Регистрация: как у сервиса пользователей (username, password, fullName, role опционально) */
export type RegisterBody = LoginBody & {
  fullName?: string | null
}

export type MeProfile = {
  username: string
  fullName: string | null
  email: string | null
  phone: string | null
  role: 'USER' | 'SELLER' | 'ADMIN'
}

export type UpdateMeProfileBody = {
  fullName: string
  email: string | null
  phone: string | null
}

export type SellerStatsDto = {
  revenueToday: number
  ordersCountToday: number
  avgCheckToday: number
}

export type SellerOrderDto = {
  id: string
  date: string
  buyerName: string
  address: string
  comment: string
  status: string
  items: { id: string; title: string; qty: number }[]
  totalRub: number
}

export type BuyerOrderDto = {
  id: string
  number: string
  date: string
  amount: number
  status: 'placed' | 'in_transit' | 'delivered'
  sellerName: string
  items: { id: string; productName: string; quantity: number; price: number }[]
}

export type CheckoutLine = {
  productId: number
  quantity: number
}

export type CheckoutBody = {
  paymentTiming: 'now' | 'on_delivery'
  lines: CheckoutLine[]
}

export type CheckoutPaymentResult = {
  message?: string
  confirmationUrl?: string
  paymentId?: number
}

export type MeAddress = {
  id: number
  city: string
  street: string
  building: string
  apartment?: string | null
  postalCode: string
  isDefault: boolean
}

export type CreateAddressBody = {
  city: string
  street: string
  building: string
  apartment?: string | null
  postalCode: string
  isDefault?: boolean
}

export type PaymentStatusResult = {
  paymentId: number
  status: string
  yookassaPaymentId?: string | null
}

export type AssistantChatTurn = {
  role: 'user' | 'assistant'
  content: string
}

export type AssistantChatBody = {
  message: string
  history: AssistantChatTurn[]
}

export type AssistantChatResult = {
  reply: string
  mentionedProductIds: number[]
  executedActions: string[]
}

const injected = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMainProducts: builder.query<ApiProductDto[], void>({
      query: () => '/main',
      providesTags: ['Catalog'],
    }),
    getSellerMyProducts: builder.query<ApiProductDto[], void>({
      query: () => '/seller/my_products',
      providesTags: ['SellerCatalog'],
    }),
    login: builder.mutation<LoginResponse, LoginBody>({
      query: (body) => ({
        url: '/login',
        method: 'POST',
        body: { username: body.username, password: body.password, role: null },
      }),
    }),
    registerBuyer: builder.mutation<string, RegisterBody>({
      query: (body) => ({
        url: '/register',
        method: 'POST',
        body: {
          username: body.username,
          password: body.password,
          role: null,
          fullName: body.fullName?.trim() || null,
        },
        responseHandler: (response) => response.text(),
      }),
    }),
    registerSeller: builder.mutation<string, RegisterBody>({
      query: (body) => ({
        url: '/register_seller',
        method: 'POST',
        body: {
          username: body.username,
          password: body.password,
          role: null,
          fullName: body.fullName?.trim() || null,
        },
        responseHandler: (response) => response.text(),
      }),
    }),
    buyProduct: builder.mutation<string, number>({
      query: (productId) => ({
        url: `/buy_product/${productId}`,
        method: 'POST',
        responseHandler: (response) => response.text(),
      }),
    }),
    checkout: builder.mutation<CheckoutPaymentResult | string, CheckoutBody>({
      query: (body) => ({
        url: '/checkout',
        method: 'POST',
        body,
        responseHandler: async (response) => {
          const text = await response.text()
          if (!text) return ''
          try {
            return JSON.parse(text) as CheckoutPaymentResult | string
          } catch {
            return text
          }
        },
      }),
      invalidatesTags: ['SellerOrders', 'SellerStats', 'BuyerOrders'],
    }),
    getPaymentStatus: builder.query<PaymentStatusResult, number>({
      query: (id) => `/payments/${id}/status`,
    }),
    syncPayment: builder.mutation<PaymentStatusResult, number>({
      query: (id) => ({
        url: `/payments/${id}/sync`,
        method: 'POST',
      }),
      invalidatesTags: ['BuyerOrders', 'SellerOrders', 'SellerStats'],
    }),
    getMeAddresses: builder.query<MeAddress[], void>({
      query: () => '/me/addresses',
      providesTags: ['MeAddresses'],
    }),
    createMeAddress: builder.mutation<MeAddress, CreateAddressBody>({
      query: (body) => ({
        url: '/me/addresses',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['MeAddresses'],
    }),
    assistantChat: builder.mutation<AssistantChatResult, AssistantChatBody>({
      query: (body) => ({
        url: '/assistant/chat',
        method: 'POST',
        body,
      }),
    }),
    getSellerOrders: builder.query<SellerOrderDto[], void>({
      query: () => '/seller/orders',
      providesTags: ['SellerOrders'],
    }),
    getSellerStats: builder.query<SellerStatsDto, void>({
      query: () => '/seller/stats',
      providesTags: ['SellerStats'],
    }),
    addProduct: builder.mutation<
      string,
      {
        name: string
        description?: string
        countOfProduct?: number
        rating?: number
        price?: number
        imageUrl?: string | null
      }
    >({
      query: (body) => ({
        url: '/addproduct',
        method: 'POST',
        body: {
          name: body.name,
          description: body.description ?? '',
          countOfProduct: body.countOfProduct ?? 0,
          rating: body.rating ?? 4.5,
          price: body.price ?? 0,
          imageUrl: body.imageUrl ?? null,
        },
        responseHandler: (response) => response.text(),
      }),
      invalidatesTags: ['Catalog', 'SellerCatalog'],
    }),
    updateSellerProduct: builder.mutation<
      ApiProductDto,
      {
        id: number
        description?: string
        price?: number
        countOfProduct?: number
        imageUrl?: string | null
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/seller/product/${id}`,
        method: 'PUT',
        body: {
          description: body.description ?? '',
          price: body.price ?? 0,
          countOfProduct: body.countOfProduct,
          imageUrl: body.imageUrl ?? null,
        },
      }),
      invalidatesTags: ['Catalog', 'SellerCatalog'],
    }),
    changePassword: builder.mutation<
      void,
      { currentPassword: string; newPassword: string }
    >({
      query: (body) => ({
        url: '/me/password',
        method: 'PUT',
        body,
      }),
    }),
    getMeProfile: builder.query<MeProfile, void>({
      query: () => '/me/profile',
      providesTags: ['MeProfile'],
    }),
    getBuyerOrders: builder.query<BuyerOrderDto[], void>({
      query: () => '/me/orders',
      providesTags: ['BuyerOrders'],
    }),
    updateMeProfile: builder.mutation<void, UpdateMeProfileBody>({
      query: (body) => ({
        url: '/me/profile',
        method: 'PUT',
        body: {
          fullName: body.fullName,
          email: body.email,
          phone: body.phone,
        },
      }),
      invalidatesTags: ['MeProfile'],
    }),
    uploadProductImage: builder.mutation<{ relativeUrl: string }, File>({
      query: (file) => {
        const formData = new FormData()
        formData.append('file', file)
        return {
          url: '/seller/product_image',
          method: 'POST',
          body: formData,
        }
      },
    }),
  }),
})

export const marketplaceApi = injected

export const {
  useGetMainProductsQuery,
  useGetSellerMyProductsQuery,
  useLoginMutation,
  useRegisterBuyerMutation,
  useRegisterSellerMutation,
  useBuyProductMutation,
  useCheckoutMutation,
  useGetSellerOrdersQuery,
  useGetSellerStatsQuery,
  useAddProductMutation,
  useUpdateSellerProductMutation,
  useChangePasswordMutation,
  useGetMeProfileQuery,
  useGetBuyerOrdersQuery,
  useUpdateMeProfileMutation,
  useUploadProductImageMutation,
  useGetPaymentStatusQuery,
  useSyncPaymentMutation,
  useGetMeAddressesQuery,
  useCreateMeAddressMutation,
  useAssistantChatMutation,
} = injected

/** Относительный путь для сохранения в БД (полный URL собирается в mapApiProductToCatalog) */
export function productImageUrlFromUploadResponse(relativeUrl: string): string {
  return relativeUrl.startsWith('/') ? relativeUrl : `/${relativeUrl}`
}
