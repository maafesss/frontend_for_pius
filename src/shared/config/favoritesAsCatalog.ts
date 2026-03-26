import { MOCK_FAVORITES } from './mockData'
import type { CatalogProduct } from './newProducts'

/** Товары из бывшего «избранного» — показываются на странице новинок */
export const FAVORITES_AS_CATALOG: CatalogProduct[] = MOCK_FAVORITES.map((f) => ({
  id: `fav-${f.id}`,
  title: f.name,
  description: 'Из подборки для вас',
  longDescription:
    'Товар из вашей подборки избранного. Добавьте в корзину в один клик — как и любую новинку.',
  image: f.imageUrl ?? '/images/carousel-1.png',
  price: f.price,
}))
