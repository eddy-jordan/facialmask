import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="on-photo container-page max-w-xl py-24 text-center">
      <div className="glass rounded-[2rem] px-6 py-12">
      <p className="eyebrow">Page not found</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-plum-950">We couldn’t find that page</h1>
      <p className="mt-3 text-muted">It may have moved, or the product is no longer available.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/shop" className="btn btn-primary">
          Browse the shop
        </Link>
        <Link href="/" className="btn btn-outline">
          Go home
        </Link>
      </div>
      </div>
    </div>
  )
}
