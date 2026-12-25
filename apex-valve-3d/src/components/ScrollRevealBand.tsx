'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface ScrollRevealBandProps {
  children: ReactNode;
  className?: string;
}

export function ScrollRevealBand({ children, className = '' }: ScrollRevealBandProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const items = Array.from(el.querySelectorAll<HTMLElement>('[data-reveal-card]'));
    if (items.length === 0) return;

    // Never hide content already inside or above the viewport on load/anchor navigation
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    let revealed = false;

    const playReveal = () => {
      if (revealed) return;
      revealed = true;
      gsap.fromTo(
        items,
        { y: 18, opacity: 0.15 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    };

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 94%',
      once: true,
      onEnter: playReveal,
      onEnterBack: playReveal,
    });

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          playReveal();
          io.disconnect();
        }
      },
      { threshold: 0.02, rootMargin: '40px 0px' }
    );
    io.observe(el);

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      st.kill();
    };
  }, []);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
