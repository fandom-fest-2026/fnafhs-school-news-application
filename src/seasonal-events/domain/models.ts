export interface GalleryMedia {
  name: string
  url: string
  category: string
}
export interface Gallery {
  slug: string
  name: string
  description: string
  photos: GalleryMedia[]
  videos: GalleryMedia[]
}
