/**
 * Inlined into <head> and run before first paint: marks <html> with data-js
 * so scroll-reveal elements start hidden (see globals.css). Without
 * JavaScript the attribute is never set and everything is simply visible.
 *
 * The reveal / parallax / progress logic itself lives in
 * components/ScrollMotion.tsx and only starts after React has hydrated:
 * touching server-rendered elements any earlier makes React report a
 * hydration mismatch. <html> is the one element allowed to differ
 * (it has suppressHydrationWarning).
 */
export const EFFECTS_SCRIPT = `document.documentElement.setAttribute('data-js','')`
