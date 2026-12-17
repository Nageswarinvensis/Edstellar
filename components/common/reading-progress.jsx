"use client";

import { useEffect, useRef } from "react";

import Box from "@/components/ui/Box";

/**
 * Hairline at the very top of the viewport tracking scroll depth through
 * the page. Sits above `SiteHeader` (z-1000 vs the header's z-900/mobile
 * nav's z-899) so it stays visible whether the header is pinned, hidden,
 * or a page-level sub-nav has taken over underneath it.
 *
 * Decorative only, so `aria-hidden` and no progressbar role: as a Base UI
 * Progress it was announced to screen readers ("progress bar, 37%") as the
 * page scrolled, and its locale-formatted `aria-valuetext` ("0 %" in German)
 * did not match the server's HTML.
 *
 * The bar is scaled with `transform` straight from the scroll handler (one
 * write per animation frame): no React re-render per scroll frame, and no
 * layout, as animating `width` would cause.
 */
export default function ReadingProgress() {
  const barRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;

    function update() {
      const { scrollTop, scrollHeight, clientHeight } =
        document.documentElement;
      const max = scrollHeight - clientHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, scrollTop / max)) : 0;
      bar.style.transform = `scaleX(${progress})`;
    }

    let raf = 0;
    function onScroll() {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <Box
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-1000 h-0.75"
    >
      <Box
        ref={barRef}
        className="h-full w-full origin-left [transform:scaleX(0)] bg-lime transition-transform duration-100 ease-linear"
      />
    </Box>
  );
}
