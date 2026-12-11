import type { MetadataRoute } from 'next'
import { catalog } from '../lib/catalog'
import { siteUrl } from '../lib/config'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteUrl) return []
  const { buildings } = await catalog()
  return ['/', '/map', ...buildings.map(item => `/buildings/${item.slug}`)].map(path => ({ url: new URL(path, siteUrl).href }))
}
