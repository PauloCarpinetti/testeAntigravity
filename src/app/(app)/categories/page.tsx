import { CategoriesManager } from '@/components/categories/categories-manager'
import { getCategories } from '@/lib/queries/finance'

export default async function CategoriesPage() {
  const categories = await getCategories()
  return <CategoriesManager categories={categories} />
}
