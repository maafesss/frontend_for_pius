export { baseApi } from './baseApi'
export {
  marketplaceApi,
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
  useGetMeProfileQuery,
  useUpdateMeProfileMutation,
  useUploadProductImageMutation,
  productImageUrlFromUploadResponse,
} from './marketplaceApi'
export type {
  LoginBody,
  LoginResponse,
  RegisterBody,
  MeProfile,
  UpdateMeProfileBody,
  SellerStatsDto,
  SellerOrderDto,
  CheckoutBody,
  CheckoutLine,
} from './marketplaceApi'
