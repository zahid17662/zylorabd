import { Link } from 'react-router-dom'
import { Phone, MapPin, Clock, MessageCircle } from 'lucide-react'
import { Services, Story } from '../components/Sections'
import { PageShell } from './PageShell'

const PHONE = '+880 1700-000000'
const TEL = 'tel:+8801700000000'
const WHATSAPP = 'https://wa.me/8801700000000'
const MAP = 'https://www.google.com/maps?q=Gulshan%201%2C%20Dhaka'

export function AboutPage() {
  return (
    <PageShell title="Our Story" sub="About Zylora">
      <Story />
    </PageShell>
  )
}

export function ServicesPage() {
  return (
    <PageShell title="Zylora Services" sub="Here to help" intro="Payment, delivery, exchange and styling help, all in one place.">
      <Services />
      <section className="mx-auto grid max-w-[1100px] gap-8 px-6 pb-16 md:grid-cols-3 md:px-10">
        {[
          ['Delivery', 'Inside Dhaka ৳70 · Outside Dhaka ৳130. Orders are confirmed by phone before they ship.'],
          ['Payment', 'Cash on Delivery across Bangladesh. bKash, Nagad and card payments are available at checkout.'],
          ['Exchange', 'Wrong size? Exchange within 7 days of delivery, as long as the piece is unworn with its tags.'],
        ].map(([t, d]) => (
          <div key={t} className="border-t border-ink pt-5">
            <h2 className="font-serif text-[24px]">{t}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">{d}</p>
          </div>
        ))}
      </section>
    </PageShell>
  )
}

// Indicative garment measurements in inches. Confirm against your real size chart before relying on them.
const CHART = [
  ['S', '34', '28', '36'],
  ['M', '36', '30', '38'],
  ['L', '38', '32', '40'],
  ['XL', '40', '34', '42'],
  ['XXL', '42', '36', '44'],
]

export function SizeGuidePage() {
  return (
    <PageShell title="Size Guide" sub="Find your fit" intro="Measure over light clothing and pick the size that matches your largest measurement.">
      <section className="mx-auto max-w-[760px] px-4 py-10 md:py-14">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-center text-[14px]">
            <thead>
              <tr className="border-b border-ink text-[12px] tracking-widest uppercase">
                <th className="py-3">Size</th><th>Bust (in)</th><th>Waist (in)</th><th>Hip (in)</th>
              </tr>
            </thead>
            <tbody>
              {CHART.map(([s, ...m]) => (
                <tr key={s} className="border-b border-line">
                  <td className="py-3 font-medium">{s}</td>
                  {m.map((v, i) => <td key={i}>{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-[13px] leading-relaxed text-muted">
          Between two sizes? Take the larger one for a relaxed fit. Still unsure? <Link to="/contact" className="underline">Ask our stylists</Link>.
        </p>
      </section>
    </PageShell>
  )
}

export function ContactPage() {
  const row = 'flex items-start gap-4 border-b border-line py-5'
  return (
    <PageShell title="Contact Us" sub="We are here" intro="Questions about a size, an order or a gift? Reach us the way that suits you.">
      <section className="mx-auto grid max-w-[1100px] gap-10 px-6 py-10 md:grid-cols-2 md:px-10 md:py-16">
        <div>
          <a href={TEL} className={row}><Phone className="mt-1 size-5" strokeWidth={1.4} /><span><b className="block font-medium">Call</b><span className="text-[14px] text-muted">{PHONE}</span></span></a>
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className={row}><MessageCircle className="mt-1 size-5" strokeWidth={1.4} /><span><b className="block font-medium">WhatsApp</b><span className="text-[14px] text-muted">Styling help, 10am – 10pm</span></span></a>
          <a href={MAP} target="_blank" rel="noreferrer" className={row}><MapPin className="mt-1 size-5" strokeWidth={1.4} /><span><b className="block font-medium">Boutique</b><span className="text-[14px] text-muted">Gulshan 1, Dhaka</span></span></a>
          <div className={row}><Clock className="mt-1 size-5" strokeWidth={1.4} /><span><b className="block font-medium">Opening hours</b><span className="text-[14px] text-muted">Open daily 11am – 9pm</span></span></div>
          <p className="mt-6 text-[13px] text-muted">Track an order? <Link to="/track" className="underline">Go to order tracking</Link>.</p>
        </div>
        <iframe
          title="Zylora boutique location"
          src="https://www.google.com/maps?q=Gulshan%201%2C%20Dhaka&z=14&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-[320px] w-full border-0 grayscale md:h-full md:min-h-[360px]"
        />
      </section>
    </PageShell>
  )
}
