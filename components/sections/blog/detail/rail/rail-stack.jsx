"use client";

import { Children, useEffect, useRef, useState } from "react";

import Box from "@/components/ui/Box";
import { cn } from "@/lib/utils";

/**
 * The blog rail's sticky column: `pinned` on top for the whole article, and
 * below it one card at a time from `children`, swapped in place (cross-fade)
 * as the reader moves through the article. Cards never scroll under the
 * pinned one, and never scroll inside the rail: each card is sized to fit the
 * screen height left under the pinned card (short screens get compact
 * layouts — see `category-explorer.jsx`, `catalog-rail.jsx`,
 * `coaching-rail.jsx`).
 *
 * Every card stays in the server HTML; inactive ones are only hidden
 * (`invisible`, so they also leave the tab order) and taken out of the flow,
 * so the box is as tall as the active card.
 *
 * Below `lg` (no third column) the rail follows the article as a plain
 * stack: nothing sticky, every card shown, in order.
 *
 * Client leaf only for the scroll position → active card index.
 */
export default function RailStack({ pinned, children }) {
  const cards = Children.toArray(children);
  const ref = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const column = ref.current?.parentElement;
    if (!column) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = column.getBoundingClientRect();
      const travel = Math.max(rect.height - window.innerHeight, 1);
      const progress = Math.min(Math.max(-rect.top / travel, 0), 0.999);
      setActive(Math.floor(progress * cards.length));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [cards.length]);

  // Sticks 10px below the site header: 69px (h-17 + 1px border) + 10px.
  return (
    <Box ref={ref} className="lg:sticky lg:top-[79px]">
      {pinned}
      <Box className="relative mt-3 max-lg:mt-0 max-lg:flex max-lg:flex-col max-lg:gap-3">
        {cards.map((card, index) => (
          <Box
            key={card.key ?? index}
            className={cn(
              "lg:transition-[opacity,visibility] lg:duration-300 motion-reduce:transition-none",
              index === active
                ? "lg:visible lg:opacity-100"
                : "lg:invisible lg:absolute lg:inset-x-0 lg:top-0 lg:h-full lg:overflow-hidden lg:opacity-0",
            )}
          >
            {card}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
