import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

export function useLenis() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: true,
      syncTouchLerp: 0.09,
      touchInertiaExponent: 1.6,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.35,
      autoResize: true,
    });

    const win = window as Window & { lenis?: Lenis };
    lenisRef.current = lenis;
    win.lenis = lenis;

    // RAF loop
    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    // Wire up anchor <a href="#section"> clicks
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href) return;
      e.preventDefault();
      if (href === '#top') {
        lenis.scrollTo(0, { duration: 1.25 });
        return;
      }
      const el = document.querySelector(href);
      if (el) lenis.scrollTo(el as HTMLElement, { offset: -64, duration: 1.25 });
    };
    document.addEventListener('click', handleAnchorClick);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      if (win.lenis === lenis) {
        win.lenis = undefined;
      }
      document.removeEventListener('click', handleAnchorClick);
    };
  }, []);

  return lenisRef;
}
