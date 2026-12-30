import { computed, useRoute, useRouter } from '#imports'

/** Catalogue filters, sort and page kept in the URL so back/forward and shared links restore them. */
export function useCatalogQuery() {
  const route = useRoute()
  const router = useRouter()
  const str = (k: string) => (typeof route.query[k] === 'string' ? (route.query[k] as string) : '')
  const q = computed(() => ({
    search: str('q').slice(0, 60), categoryId: str('categoria'), collectionId: str('coleccion'), sort: str('orden'),
    page: Math.max(1, Number(route.query.pagina) || 1), min: str('min'), max: str('max'), inStock: route.query.disponible === '1',
  }))
  function setQuery(patch: Record<string, string | undefined>) { router.push({ query: { ...route.query, ...patch } }) }
  const page = computed({ get: () => q.value.page, set: (v: number) => setQuery({ pagina: v > 1 ? String(v) : undefined }) })
  return { q, setQuery, page }
}
