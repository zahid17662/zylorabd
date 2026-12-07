import type { ReactNode } from 'react'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { useDocumentTitle } from '../useDocumentTitle'

/** Common frame for the inner pages: header, a titled banner, the content, footer. */
export function PageShell({ title, sub, intro, children }: { title: string; sub?: string; intro?: string; children: ReactNode }) {
  useDocumentTitle(`${title} - Zylora`)
  return (
    <>
      <Header />
      <main className="pt-[60px] md:pt-0">
        <header className="border-b border-line bg-cream px-6 py-10 text-center md:py-16">
          {sub && <p className="caps mb-3 !text-[11px] text-muted">{sub}</p>}
          <h1 className="font-serif text-[34px] leading-tight md:text-[52px]">{title}</h1>
          {intro && <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted">{intro}</p>}
        </header>
        {children}
      </main>
      <Footer />
    </>
  )
}
