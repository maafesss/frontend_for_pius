import { useEffect, useMemo, useState } from 'react'

import { useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '@features/auth'

import { CatalogProductCard } from '@features/catalog-product'

import { ProductDetailDialog } from '@features/product-detail'

import { ROUTES } from '@shared/config/routes'

import { FAVORITES_AS_CATALOG } from '@shared/config/favoritesAsCatalog'

import { NEW_PRODUCTS, type CatalogProduct } from '@shared/config/newProducts'



export function NewPage() {

  const location = useLocation()

  const navigate = useNavigate()

  const { isAuthenticated, role } = useAuth()

  const isSeller = isAuthenticated && role === 'seller'

  const [detailProduct, setDetailProduct] = useState<CatalogProduct | null>(null)



  const catalogRows = useMemo(
    () => ({ favoritesBlock: FAVORITES_AS_CATALOG, newProducts: NEW_PRODUCTS }),
    []
  )



  useEffect(() => {

    if (!isAuthenticated || role !== 'seller') return

    if (location.pathname !== ROUTES.NEW) return

    const tail = `${location.search}${location.hash}`

    navigate(`${ROUTES.SELLER_NEW}${tail}`, { replace: true })

  }, [isAuthenticated, role, location.pathname, location.search, location.hash, navigate])



  useEffect(() => {

    const hash = location.hash.replace(/^#/, '')

    if (!hash) return

    const t = window.setTimeout(() => {

      document.getElementById(hash)?.scrollIntoView({

        behavior: 'smooth',

        block: 'center',

      })

    }, 100)

    return () => window.clearTimeout(t)

  }, [location.hash, location.pathname])



  const renderGrid = (cards: CatalogProduct[]) => (

    <div className="grid w-full max-w-[1280px] grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 lg:gap-6">

      {cards.map((card) => (

        <CatalogProductCard

          key={card.id}

          id={card.id}

          product={card}

          onOpenDetail={isSeller ? undefined : setDetailProduct}

          className="scroll-mt-24"

        />

      ))}

    </div>

  )



  return (

    <div className="w-full min-w-0">

      <div className="hero-spotlight">

        <h1 className="hero-spotlight__title">Новинки</h1>

        <p className="hero-spotlight__text new-page__tagline">

          То, что все ищут — только у нас. Первыми пробуйте тренды сезона

        </p>

      </div>



      <section className="cards-section mt-6 sm:mt-8">

        {catalogRows.favoritesBlock.length > 0 ? (

          <div className="mb-8 sm:mb-10">

            <h2 className="mb-3 text-base font-semibold sm:mb-4 sm:text-lg">Для вас из подборки</h2>

            {renderGrid(catalogRows.favoritesBlock)}

          </div>

        ) : null}

        <div>

          <h2 className="mb-3 text-base font-semibold sm:mb-4 sm:text-lg">Новинки сезона</h2>

          {renderGrid(catalogRows.newProducts)}

        </div>

      </section>



      {!isSeller ? (

        <ProductDetailDialog

          product={detailProduct}

          open={detailProduct !== null}

          onOpenChange={(open) => {

            if (!open) setDetailProduct(null)

          }}

        />

      ) : null}

    </div>

  )

}

