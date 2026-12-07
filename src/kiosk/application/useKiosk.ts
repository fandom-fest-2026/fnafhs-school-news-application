import { useRemote } from '../../shared/application/useRemote'
import { kioskApi } from '../infrastructure/kiosk-api'
import type { ShopCatalog } from '../domain/models'

export function useShops() {
  return useRemote((signal) => kioskApi.shops(signal), [])
}
export function useShopCatalog(slug: () => string) {
  return useRemote<ShopCatalog | null>(
    (signal) => (slug() ? kioskApi.catalog(slug(), signal) : Promise.resolve(null)),
    null,
    slug,
  )
}
