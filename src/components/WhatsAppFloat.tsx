import { WhatsAppIcon } from './Icons'

export function WhatsAppFloat({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-gradient-to-br from-[#2cc368] to-[#1a9a4c] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_12px_28px_-8px_rgba(31,168,85,0.7)] transition hover:scale-105"
    >
      <WhatsAppIcon size={28} />
    </a>
  )
}
