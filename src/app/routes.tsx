import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Layout } from '@widgets/layout'
import { ProtectedBuyerRoute, ProtectedSellerRoute } from '@features/auth'
import { HomePage } from '@pages/home'
import { NewPage } from '@pages/new'
import { CartPage } from '@pages/cart'
import { LoginPage } from '@pages/login'
import { AboutPage } from '@pages/about'
import { DashboardPage } from '@pages/dashboard'
import { SettingsPage } from '@pages/settings'
import { SellerDashboardPage } from '@pages/seller/dashboard'
import { SellerOrdersPage } from '@pages/seller/orders'
import { SellerSettingsPage } from '@pages/seller/settings'
import { ROUTES } from '@shared/config/routes'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: ROUTES.NEW,
        element: <NewPage />,
      },
      {
        path: ROUTES.CART,
        element: <CartPage />,
      },
      {
        path: ROUTES.LOGIN,
        element: <LoginPage />,
      },
      {
        path: ROUTES.ABOUT,
        element: <AboutPage />,
      },
      {
        path: ROUTES.DASHBOARD,
        element: (
          <ProtectedBuyerRoute>
            <DashboardPage />
          </ProtectedBuyerRoute>
        ),
      },
      {
        path: ROUTES.SETTINGS,
        element: (
          <ProtectedBuyerRoute>
            <SettingsPage />
          </ProtectedBuyerRoute>
        ),
      },
      {
        path: 'seller',
        element: <ProtectedSellerRoute />,
        children: [
          {
            index: true,
            element: <SellerDashboardPage />,
          },
          {
            path: 'orders',
            element: <SellerOrdersPage />,
          },
          {
            path: 'settings',
            element: <SellerSettingsPage />,
          },
          {
            path: 'new',
            element: <NewPage />,
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to={ROUTES.HOME} replace />,
  },
])
