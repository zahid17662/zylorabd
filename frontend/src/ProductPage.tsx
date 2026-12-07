import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Info, Minus, Phone, Plus, Ruler, ShoppingCart, Zap } from 'lucide-react'
import { api, toProduct, type ApiProduct } from './api'
import { useCart } from './cart'
import { useCatalog } from './catalog'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { ProductCard } from './components/ProductCard'
import { MediaCarousel, type Slide } from './components/ui/MediaCarousel'
import { img, SIZES, type Product, type Size } from './data'
import { fetchSupabaseProducts, productsFromSupabase } from './supabase'
import { useDocumentTitle } from './useDocumentTitle'

const PHONE_TEL = 'tel:+8801700000000'
const WHATSAPP = 'https://wa.me/8801700000000'

/** Admin descriptions are plain text: "1. Heading:" lines and "Label: value" lines get bold labels. */
function Description({ text }: { text: string }) {
  return (
    <div className="space-y-2 text-[15px] leading-relaxed">
      {text.split('\n').map((raw, i) => {
        const line = raw.trim()
        if (!line) return <div key={i} className="h-1" />
        if (/^\d+[.)]\s/.test(line) || /:$/.test(line)) return <p key={i} className="pt-2 font-bold">{line}</p>
        const m = /^([^:]{1,40}):\s*(.+)$/.exec(line)
        return m ? (
          <p key={i}><b>{m[1]}:</b> {m[2]}</p>
        ) : (
          <p key={i}>{line}</p>
        )
      })}
    </div>
  )
}

/** /product/:id, a full product page: gallery, info, size, quantity, order buttons and related pieces. */
export default function ProductPage() {
  const { id = '' } = useParams()
  const { products, loading } = useCatalog()
  const found = products.find((p) => p.id === id)
  if (!found) {
    return (
      <>
        <Header />
        <main className="px-6 pt-[120px] pb-24 text-center md:pt-24">
          <h1 className="font-serif text-[30px]">{loading ? 'Loading…' : 'Product not found'}</h1>
          {!loading && (
            <p className="mt-4 text-[14px] text-muted">
              It may have been removed. <Link to="/shop" className="underline">Browse everything</Link>
            </p>
          )}
        </main>
        <Footer />
      </>
    )
  }
  return <Detail key={found.id} base={found} all={products} />
}

function Detail({ base, all }: { base: Product; all: Product[] }) {
  const { add, setOpen, setCheckout } = useCart()
  const [p, setP] = useState<Product>(base)
  const [size, setSize] = useState<Size | null>(null)
  const [qty, setQty] = useState(1)
  const [nudge, setNudge] = useState(false)
  useDocumentTitle(`${p.title} - Zylora`)

  useEffect(() => window.scrollTo(0, 0), [base.id])

  // Keep stock live: refresh on open and every 15 s while the page is open.
  useEffect(() => {
    let alive = true
    const load = () =>
      (productsFromSupabase
        ? fetchSupabaseProducts(base.id).then((r) => (r[0] ? r[0] : Promise.reject(new Error('gone'))))
        : api<ApiProduct>(`/products/${base.id}`)
      )
        .then((d) => alive && setP(toProduct(d)))
        .catch(() => undefined)
    load()
    const timer = setInterval(load, 15000)
    return () => {
      alive = false
      clearInterval(timer)
    }
  }, [base.id])

  const sizes = SIZES.filter((s) => s in p.stock)
  const total = sizes.reduce((n, s) => n + (p.stock[s] ?? 0), 0)
  const soldOut = total === 0
  const single = sizes.length === 1 ? sizes[0] : null
  const chosen: Size | null = single && (p.stock[single] ?? 0) > 0 ? single : size && (p.stock[size] ?? 0) > 0 ? size : null
  const available = chosen ? (p.stock[chosen] ?? 0) : total
  const qtyShown = Math.max(1, Math.min(qty, Math.max(available, 1)))

  const slides: Slide[] = [
    ...p.images.map((src): Slide => ({ kind: 'image', src: img(src, 800, 1000) })),
    ...(p.video ? [{ kind: 'video', src: p.video } as Slide] : []),
  ]
  const cover = p.images[0] ? img(p.images[0], 900, 1125) : undefined

  const related = useMemo(() => {
    const others = all.filter((x) => x.id !== p.id)
    const same = others.filter((x) => x.category.trim().toLowerCase() === p.category.trim().toLowerCase())
    return [...same, ...others.filter((x) => !same.includes(x))].slice(0, 4)
  }, [all, p.id, p.category])

  const needSize = (): boolean => {
    if (chosen) return false
    setNudge(true)
    setTimeout(() => setNudge(false), 600)
    return true
  }
  const addQty = (s: Size) => {
    for (let i = 0; i < qtyShown; i++) add(p, s)
  }
  const onAdd = () => {
    if (needSize() || !chosen) return
    addQty(chosen)
  }
  const onBuyNow = () => {
    if (needSize() || !chosen) return
    addQty(chosen)
    setOpen(false)
    setCheckout(true)
  }

  const pageUrl = typeof window !== 'undefined' ? window.location.href : ''
  const waText = `Hello Zylora, I want to order:\n${p.title}${chosen ? `\nSize: ${chosen}` : ''}\nQuantity: ${qtyShown}\n${pageUrl}`
  const btn = 'flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-[15px] font-semibold text-white shadow-md transition active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50'
  const card = 'rounded-2xl bg-white p-5 shadow-[0_2px_14px_rgba(0,0,0,.06)]'

  return (
    <>
      <Header />
      <main className="bg-cream/40 pt-[60px] md:pt-0">
        <div className="mx-auto grid max-w-[1200px] gap-6 px-4 py-6 md:grid-cols-12 md:gap-10 md:px-10 md:py-12">
          <div className="md:col-span-6">
            <div className="md:sticky md:top-24">
              <MediaCarousel slides={slides} alt={p.title} poster={cover} />
            </div>
          </div>

          <div className="flex flex-col gap-4 md:col-span-6">
            <div>
              <Link to={`/category/${encodeURIComponent(p.category)}`} className="caps !text-[10px] text-muted hover:text-ink">{p.category}</Link>
              <h1 className="mt-2 font-serif text-[28px] leading-tight md:text-[36px]">{p.title}</h1>
              <p className="mt-4 flex flex-wrap items-center gap-3">
                <span className="text-[24px] font-extrabold tracking-tight">TK. {(p.salePrice ?? p.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                {p.salePrice && (
                  <>
                    <del className="text-[16px] text-muted">TK. {p.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</del>
                    <span className="rounded-full border border-orange-300 bg-orange-50 px-3 py-1 text-[12px] font-semibold text-orange-600">
                      {Math.round((1 - p.salePrice / p.price) * 100)}% OFF
                    </span>
                  </>
                )}
              </p>
              <p className={`mt-3 flex items-center gap-2 text-[14px] font-semibold ${soldOut ? 'text-red-600' : total <= 5 ? 'text-orange-600' : 'text-emerald-600'}`}>
                <span className={`size-2.5 rounded-full ${soldOut ? 'bg-red-500' : total <= 5 ? 'bg-orange-500' : 'bg-emerald-500'}`} />
                {soldOut ? 'Sold out' : total <= 5 ? `Only ${total} left` : 'In Stock'}
              </p>
            </div>

            {p.description.trim() && <Description text={p.description} />}

            {!soldOut && !single && (
              <section className={nudge ? 'animate-[shake_.3s_2]' : ''}>
                <div className="flex items-center justify-between">
                  <h2 className="text-[13px] font-bold tracking-widest uppercase">
                    Size: <span className="ml-1 text-orange-500 normal-case">{chosen ?? 'Select Size'}</span>
                  </h2>
                  <Link to="/size-guide" className="flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[13px]">
                    <Ruler className="size-4" strokeWidth={1.5} /> Size Chart
                  </Link>
                </div>
                <div className="mt-4 flex flex-wrap gap-3" role="radiogroup" aria-label="Size">
                  {sizes.map((s) => {
                    const left = p.stock[s] ?? 0
                    const out = left === 0
                    const selected = chosen === s
                    return (
                      <button
                        key={s}
                        role="radio"
                        aria-checked={selected}
                        disabled={out}
                        onClick={() => setSize(s)}
                        className={`min-w-[68px] rounded-xl border px-4 py-3 text-center transition ${
                          selected ? 'border-ink bg-ink text-white shadow-md' : 'border-line bg-white hover:border-ink'
                        } ${out ? 'cursor-not-allowed text-muted/50' : ''}`}
                      >
                        <span className={`block text-[15px] font-bold ${out ? 'line-through' : ''}`}>{s}</span>
                        <span className={`block text-[11px] ${selected ? 'text-white/80' : out ? 'text-muted/60' : left <= 5 ? 'text-orange-600' : 'text-muted'}`}>
                          {out ? 'Sold out' : left <= 5 ? `${left} left` : 'Available'}
                        </span>
                      </button>
                    )
                  })}
                </div>
                <p className="mt-3 flex items-center gap-2 text-[13px] text-muted">
                  <Info className="size-4 shrink-0 text-orange-500" strokeWidth={1.75} />
                  Please check the size chart before ordering for the best fit.
                </p>
                {nudge && <p role="alert" className="mt-2 text-[13px] text-wine">Please select a size</p>}
              </section>
            )}

            {!soldOut && (
              <section className={`${card} text-center`}>
                <h2 className="text-[16px] font-semibold">Quantity</h2>
                <div className="mx-auto mt-3 flex max-w-[220px] items-center justify-between rounded-2xl border border-line bg-slate-50 px-3 py-2">
                  <button aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qtyShown - 1))} className="grid size-10 place-items-center"><Minus className="size-5" /></button>
                  <span className="text-[22px] font-bold" aria-live="polite">{qtyShown}</span>
                  <button aria-label="Increase quantity" onClick={() => setQty(Math.min(available, qtyShown + 1))} disabled={qtyShown >= available} className="grid size-10 place-items-center disabled:opacity-30"><Plus className="size-5" /></button>
                </div>

                <p className="caps mt-6 !text-[11px] text-muted">Available stock{chosen ? ` (${chosen})` : ''}</p>
                <p className={`mt-1 text-[44px] leading-none font-extrabold ${available <= 5 ? 'text-orange-500' : 'text-emerald-600'}`}>{available}</p>
                {available <= 5 && <p className="mt-3 text-[16px] font-bold text-red-600">HURRY! Limited stock</p>}

                <div className="mt-6 space-y-3">
                  <button onClick={onAdd} className={`${btn} bg-gradient-to-r from-red-500 to-red-600`}>
                    <ShoppingCart className="size-5" /> ADD TO CART
                  </button>
                  <button onClick={onBuyNow} className={`${btn} bg-gradient-to-r from-orange-500 to-red-600`}>
                    <Zap className="size-5" /> BUY NOW
                  </button>
                </div>
                <div className="mt-5 space-y-3 border-t border-line pt-5">
                  <a href={`${WHATSAPP}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer" className={`${btn} bg-gradient-to-r from-green-600 to-emerald-600`}>
                    WhatsApp Order
                  </a>
                  <a href={PHONE_TEL} className={`${btn} bg-gradient-to-r from-amber-500 to-yellow-400`}>
                    <Phone className="size-5" /> Call Order
                  </a>
                </div>
                <p className="mt-4 text-[12px] text-muted">Cash on Delivery or bKash / Nagad / card. Delivery ৳70 inside Dhaka, ৳130 outside.</p>
              </section>
            )}

            {soldOut && (
              <section className={`${card} text-center`}>
                <p className="text-[18px] font-bold text-red-600">Sold out</p>
                <p className="mt-2 text-[14px] text-muted">This piece is out of stock right now. Ask us if it will be back.</p>
                <a href={PHONE_TEL} className={`${btn} mt-4 bg-gradient-to-r from-amber-500 to-yellow-400`}><Phone className="size-5" /> Call Us</a>
              </section>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="px-4 pt-6 pb-16 md:px-10">
            <h2 className="mb-8 text-center font-serif text-[30px] uppercase md:text-[40px]">You may also like</h2>
            <ul className="mx-auto grid max-w-[1200px] grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
              {related.map((x) => <ProductCard key={x.id} product={x} />)}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}
