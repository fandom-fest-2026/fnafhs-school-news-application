export interface Shop {
  slug: string
  name: string
  description: string
  isPlaceholder: boolean
}
export interface CatalogItem {
  slug: string
  name: string
  description: string
}
export interface ShopCatalog {
  shop: Shop
  items: CatalogItem[]
}
