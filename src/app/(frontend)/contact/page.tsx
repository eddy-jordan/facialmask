import type { Metadata } from 'next'

import { ClockIcon, MapPinIcon, StoreIcon, TikTokIcon, TruckIcon, WhatsAppIcon } from '@/components/Icons'
import { revealDelay } from '@/components/Reveal'
import { tiktokLink, whatsappLink } from '@/lib/format'
import { getSettings } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Visit us · Delivery & pickup',
  description:
    'Find The Facialmask Store at the Weija Westhills Mall area, Accra. Nationwide delivery, free pickup, and ordering on WhatsApp.',
}

const FAQS = [
  {
    q: 'Are your products original?',
    a: 'Yes. Every product we sell is 100% authentic and sourced from trusted suppliers. If you ever have a doubt about a product, message us and we will happily show you its details.',
  },
  {
    q: 'How do I pay?',
    a: 'After you send your order on WhatsApp, we confirm availability and the delivery fee, then you pay by Mobile Money (MTN, Telecel or AirtelTigo). Pickup orders can also be paid in person.',
  },
  {
    q: 'How long does delivery take?',
    a: 'Orders within Accra usually arrive within 24 hours. Other regions are sent by trusted courier or bus service and typically take 1 to 3 days.',
  },
  {
    q: 'Can you help me choose products for my skin?',
    a: 'Absolutely. Send us a WhatsApp message describing your skin type and concerns and we will recommend a routine that suits you.',
  },
  {
    q: 'Do you sell supplements too?',
    a: 'Yes, we stock supplements for skin, hair, nails and general wellness alongside our skincare range.',
  },
]

export default async function ContactPage() {
  const settings = await getSettings()
  const mapQuery = encodeURIComponent('Weija Westhills Mall, Accra, Ghana')

  return (
    <div className="on-photo container-page pt-10 md:pt-14">
      <p className="eyebrow">Visit us</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-plum-950 sm:text-5xl">
        Come say hello
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Visit us, pick up your order, or chat with us on WhatsApp. We are always happy to help you find the right
        products.
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          <div data-reveal="left" className="glass rounded-[2rem] p-6">
            <ul className="space-y-5">
              <li className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-plum-500 to-plum-700 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
                  <MapPinIcon size={22} />
                </span>
                <div>
                  <p className="font-semibold text-plum-900">Location</p>
                  <p className="text-muted">{settings.location}</p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-sm font-semibold text-plum-700 hover:underline"
                  >
                    Get directions
                  </a>
                </div>
              </li>
              {settings.openingHours && (
                <li className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-plum-500 to-plum-700 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
                    <ClockIcon size={22} />
                  </span>
                  <div>
                    <p className="font-semibold text-plum-900">Opening hours</p>
                    <p className="text-muted">{settings.openingHours}</p>
                  </div>
                </li>
              )}
              <li className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e6f6ec] text-[#1fa855]">
                  <WhatsAppIcon size={22} />
                </span>
                <div>
                  <p className="font-semibold text-plum-900">WhatsApp</p>
                  <a
                    href={whatsappLink(settings.whatsappNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted hover:text-plum-700"
                  >
                    {settings.whatsappNumber}
                  </a>
                </div>
              </li>
              {settings.tiktokHandle && (
                <li className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-plum-500 to-plum-700 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
                    <TikTokIcon size={20} />
                  </span>
                  <div>
                    <p className="font-semibold text-plum-900">TikTok</p>
                    <a
                      href={tiktokLink(settings.tiktokHandle)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted hover:text-plum-700"
                    >
                      @{settings.tiktokHandle}
                    </a>
                  </div>
                </li>
              )}
            </ul>
            <a
              href={whatsappLink(settings.whatsappNumber, 'Hello The Facialmask Store!')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp mt-6 w-full !py-4"
            >
              <WhatsAppIcon size={20} /> Chat on WhatsApp
            </a>
          </div>
        </div>

        <div data-reveal="right" style={revealDelay(120)} className="glass rounded-[2rem] p-2">
          <div className="h-full min-h-80 overflow-hidden rounded-[1.6rem]">
          <iframe
            title="Map showing Weija Westhills Mall, Accra"
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            className="h-full min-h-80 w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          </div>
        </div>
      </div>

      <section id="delivery" className="mt-20 scroll-mt-24">
        <h2 className="font-display text-3xl font-semibold text-plum-950">Delivery & pickup</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div data-reveal="" className="glass rounded-[2rem] p-7">
            <TruckIcon size={28} className="text-plum-700" />
            <h3 className="mt-4 font-display text-xl font-semibold text-plum-900">Nationwide delivery</h3>
            <p className="mt-2 leading-relaxed text-ink/80">{settings.deliveryInfo}</p>
          </div>
          <div data-reveal="" style={revealDelay(120)} className="glass rounded-[2rem] p-7">
            <StoreIcon size={28} className="text-plum-700" />
            <h3 className="mt-4 font-display text-xl font-semibold text-plum-900">Free pickup</h3>
            <p className="mt-2 leading-relaxed text-ink/80">{settings.pickupInfo}</p>
          </div>
        </div>
      </section>

      <section id="faq" className="mt-20 max-w-3xl scroll-mt-24">
        <h2 className="font-display text-3xl font-semibold text-plum-950">Frequently asked questions</h2>
        <div data-reveal="" className="glass-soft mt-6 divide-y divide-white/80 rounded-[1.75rem] px-6">
          {FAQS.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold text-plum-900 [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="text-2xl font-light text-plum-500 transition group-open:rotate-45">+</span>
              </summary>
              <p className="pb-5 leading-relaxed text-ink/80">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
