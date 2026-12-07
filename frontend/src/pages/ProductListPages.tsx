import { Link, useSearchParams } from 'react-router-dom'
import { useCatalog } from '../catalog'
import { ProductCard } from '../components/ProductCard'
import type { Product } from '../data'
import { PageShell } from './PageShell'

function Grid({ items, empty }: { items: Product[]; empty: string }) {
  if (items.length === 0) {
    return (
      <p className="px-6 py-16 text-center text-[14px] text-muted">
        {empty} <Link to="/shop" className="underline">Browse everything</Link>
      </p>
    )
  }
  return (
    <ul className="mx-auto grid max-w-[1400px] grid-cols-2 gap-x-4 gap-y-10 px-4 py-10 md:grid-cols-4 md:px-10 md:py-14">
      {items.map((p) => <ProductCard key={p.id} product={p} />)}
    </ul>
  )
}

/** /shop: the whole catalogue with category chips (?category=Kurti). */
export function ShopPage() {
  const { products } = useCatalog()
  const [params, setParams] = useSearchParams()
  const active = params.get('category') ?? ''
  const categories = [...new Set(products.map((p) => p.category.trim()).filter(Boolean))].sort()
  const items = active ? products.filter((p) => p.category.trim().toLowerCase() === active.toLowerCase()) : products
  const chip = (on: boolean) =>
    `rounded-full border px-4 py-2 text-[13px] transition-colors ${on ? 'border-ink bg-ink text-white' : 'border-ink/25 hover:border-ink'}`

  return (
    <PageShell title="Shop All" sub={`${items.length} piece${items.length === 1 ? '' : 's'}`} intro="Every Zylora piece in one place. Filter by category, or open a piece to see sizes and stock.">
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-8 md:justify-center md:px-10">
        <button className={chip(!active)} onClick={() => setParams({})}>All</button>
        {categories.map((c) => (
          <button key={c} className={chip(c.toLowerCase() === active.toLowerCase())} onClick={() => setParams({ category: c })}>
            {c}
          </button>
        ))}
      </div>
      <Grid items={items} empty="Nothing in this category yet." />
    </PageShell>
  )
}

/** Newest pieces first (the catalogue arrives newest-first). */
export function NewArrivalsPage() {
  const { products } = useCatalog()
  return (
    <PageShell title="New Arrivals" sub="Just in" intro="The latest pieces to join the Zylora wardrobe.">
      <Grid items={products.slice(0, 12)} empty="New pieces are on their way." />
    </PageShell>
  )
}

export function EidCollectionPage() {
  const { products } = useCatalog()
  return (
    <PageShell title="The Eid Collection" sub="Limited pieces" intro="Festive kurtis, three piece sets and dresses for the days that matter most.">
      <Grid items={products.slice(4)} empty="The Eid collection is being prepared." />
    </PageShell>
  )
}

export function SalePage() {
  const { products } = useCatalog()
  return (
    <PageShell title="Flash Sale" sub="While stocks last" intro="Reduced prices on selected pieces. When a size is gone, it is gone.">
      <Grid items={products.filter((p) => p.salePrice)} empty="No sale pieces right now, check back soon." />
    </PageShell>
  )
}
