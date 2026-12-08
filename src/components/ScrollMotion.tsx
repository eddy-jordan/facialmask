'use client'

import { useEffect, useRef } from 'react'

/**
 * All scroll-linked motion, started once React has hydrated:
 *
 *  - [data-reveal]          fades/slides in when scrolled into view
 *                           (variants: up (default), left, right, zoom; stagger
 *                           with style="--reveal-delay: 120ms", or <Reveal>)
 *  - [data-parallax="0.2"]  drifts with scroll at the given speed (negative
 *                           values drift up)
 *  - scroll progress bar    thin gradient bar at the very top
 *
 * New elements (client navigation, shop filters) are picked up by a
 * MutationObserver. Reveal state is a data attribute React doesn't render,
 * so a later re-render never hides an element again. Visitors who prefer
 * reduced motion get everything shown immediately and no parallax.
 */
export function ScrollMotion() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-hydrated', '')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // ---- Reveal ----
    const show = (el: Element) => el.setAttribute('data-shown', '')
    const io =
      'IntersectionObserver' in window && !reduce
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  show(entry.target)
                  io?.unobserve(entry.target)
                }
              }
            },
            { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
          )
        : null

    const track = (node: Element | Document) => {
      const pending: Element[] = []
      if (node instanceof Element && node.matches('[data-reveal]:not([data-shown])')) pending.push(node)
      node.querySelectorAll('[data-reveal]:not([data-shown])').forEach((el) => pending.push(el))
      for (const el of pending) {
        if (io) io.observe(el)
        else show(el)
      }
    }
    track(document)

    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((n) => {
          if (n.nodeType === Node.ELEMENT_NODE) track(n as Element)
        })
      }
      onScroll()
    })
    mo.observe(document.body, { childList: true, subtree: true })

    // ---- Parallax + progress ----
    let ticking = false
    const update = () => {
      ticking = false
      const y = window.scrollY
      const max = root.scrollHeight - window.innerHeight
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`
      }
      if (reduce) return
      document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || '0')
        el.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`
      })
    }
    function onScroll() {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      io?.disconnect()
      mo.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return <div ref={barRef} className="scroll-progress" aria-hidden="true" />
}
