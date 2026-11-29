import { notFound } from 'next/navigation'
import { getPresentation } from '@/lib/sitePresentationServer'
import { pageVisible } from '@/lib/sitePresentation'
export default async function VisiblePage({ path, children }: { path: string; children: React.ReactNode }) {
  const settings = await getPresentation()
  if (!pageVisible(path, settings.hidden_pages)) notFound()
  return children
}
