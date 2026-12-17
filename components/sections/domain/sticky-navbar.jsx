"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import CtaButton from "@/components/common/cta-button";
import { setHeaderHidden } from "@/lib/client/header-visibility";

const HEADER_OFFSET = 68;

const ACTIVE_LINE_RATIO = 0.35;
const ACTIVE_LINE_MIN = HEADER_OFFSET + 60;

function scrollToHash(event) {
  const id = event.currentTarget.getAttribute("href")?.slice(1);
  const target = id && document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
}

export default function StickyTabs({ data, hasTrainers }) {
  const tabs = data?.tabs?.filter(
    (tab) => tab.id !== "trainers" || hasTrainers,
  );

  // Scroll-driven: no tab is active until its section reaches the scroll line.
  // Starts null so nothing is highlighted while the reader is still above the
  // first section (e.g. in the hero) — the effect below sets it on mount/scroll.
  const [activeId, setActiveId] = useState(null);

  const sentinelRef = useRef(null);
  const listRef = useRef(null);
  const tabRefs = useRef({});

  // Stable key so the scroll effect below doesn't re-subscribe on every render
  const tabKey = tabs?.map((tab) => tab.id).join(",") ?? "";

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const ids = tabKey ? tabKey.split(",") : [];
    let frame = 0;

    const update = () => {
      frame = 0;
      setHeaderHidden(sentinel.getBoundingClientRect().top < 0);

      const sections = ids
        .map((id) => document.getElementById(id))
        .filter(Boolean);
      if (!sections.length) return;

      const line = Math.max(
        ACTIVE_LINE_MIN,
        window.innerHeight * ACTIVE_LINE_RATIO,
      );
      // Null until a section's top crosses the line — so while the reader is
      // still above the first section, no tab is highlighted.
      // The lowest section top past the line wins, whatever the tab order:
      // the tabs need not follow the page (Paths sits above By role on the
      // page but after it in the tabs).
      let current = null;
      let currentTop = -Infinity;
      for (const section of sections) {
        const top = section.getBoundingClientRect().top;
        if (top <= line && top > currentTop) {
          current = section.id;
          currentTop = top;
        }
      }
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) current = sections[sections.length - 1].id;

      setActiveId(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      setHeaderHidden(false);
    };
  }, [tabKey]);

  useEffect(() => {
    const activeEl = tabRefs.current[activeId];
    const container = listRef.current;
    if (!activeEl || !container) return;

    // On the last tab, scroll to the very end instead of centering it — below
    // lg the CTA follows the tabs in this strip, and centering the last tab
    // would leave the CTA cut off at the right edge.
    if (activeId === tabKey.split(",").at(-1)) {
      container.scrollTo({ left: container.scrollWidth, behavior: "smooth" });
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    const delta =
      activeRect.left -
      containerRect.left -
      containerRect.width / 2 +
      activeRect.width / 2;

    container.scrollBy({ left: delta, behavior: "smooth" });
  }, [activeId, tabKey]);

  if (!tabs?.length) return null;

  const cta = data?.cta?.text ? (
    <CtaButton
      arrow
      render={
        <a
          href={`#${(data.cta.targetId || "form").replace(/^#/, "")}`}
          onClick={scrollToHash}
        />
      }
      title={data.cta.title}
    >
      {data.cta.text}
    </CtaButton>
  ) : null;

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />
      <Box
        as="nav"
        // Shared by domain, consulting and who-we-serve pages: a name true on all.
        aria-label="Page sections"
        className="sticky top-0 z-40 px-3 sm:px-5 lg:px-10 w-full border-y border-[rgba(10,22,40,0.12)] bg-[rgba(250,250,247,0.94)] backdrop-blur-[14px] shadow-[0_10px_24px_-22px_rgba(10,22,40,0.5)]"
      >
        <Box className="mx-auto flex h-15 w-full max-w-7xl items-center justify-between gap-2 sm:gap-4 lg:gap-8">
          {/* Logo: the home page, as a site logo does (it pointed to #about,
              which only domain pages have). */}
          <Link
            href="/"
            title={data?.logo?.alt || "Edstellar"}
            className="flex shrink-0 items-center pr-1"
          >
            {/* Always our own logo file: the CMS sends a hand-typed path
                (still "/course/Edstellar.svg", which 404s since the file
                was renamed). Only its alt text is used. */}
            <img decoding="async" loading="lazy"
              src="/course/edstellar.svg"
              alt={data?.logo?.alt || "Edstellar"}
              title={data?.logo?.alt || "Edstellar"}
              // Intrinsic size at the sm:h-7 height (the SVG is 318×111), so
              // the browser reserves the box before the file loads; the
              // classes still set the rendered size.
              width={80}
              height={28}
              className="h-6 sm:h-7 w-auto object-contain"
            />
          </Link>

          {/* Navigation Scroll Container */}
          <Box
            ref={listRef}
            className="flex min-w-0 flex-1 items-center overflow-x-auto no-scrollbar py-1 px-1"
          >
            {/* Tabs grow to fill the strip and spread end-to-end from sm
                (`flex-1 sm:justify-between`), so they never cluster on the
                left with a gap — but never shrink below their natural width
                (`min-w-max`), so when they don't fit, the strip scrolls. */}
            <ul className="flex h-full min-w-max flex-1 items-center justify-start gap-2 sm:justify-between sm:gap-3">
              {tabs.map((tab) => {
                // Active only when scroll-spy has reached this tab's section.
                const isActive = tab.id === activeId;

                return (
                  <li
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    className="flex h-full shrink-0 items-center scroll-ml-2"
                  >
                    <Box
                      as="a"
                      href={`#${tab.id}`}
                      onClick={scrollToHash}
                      className={`flex h-8.75 items-center justify-center rounded-[10px] px-3.25 transition-colors duration-200 ${
                        isActive
                          ? "bg-lime"
                          : "bg-transparent hover:bg-[#F1F1EC]"
                      }`}
                    >
                      <Text
                        as="span"
                        className={`whitespace-nowrap text-[12px] font-medium leading-none ${
                          isActive ? "text-ink" : "text-ink-muted"
                        }`}
                      >
                        {tab.label}
                      </Text>
                    </Box>
                  </li>
                );
              })}
            </ul>

            {/* Below lg the CTA sits at the end of the scroll strip, so the
                tabs keep the full width instead of being squeezed by it. */}
            {cta ? (
              <Box className="flex shrink-0 items-center pl-2 pr-0.5 lg:hidden [&_[data-slot=cta-button]]:px-4 [&_[data-slot=cta-button]]:py-2.5 [&_[data-slot=cta-button]]:text-[13px]">
                {cta}
              </Box>
            ) : null}
          </Box>

          {/* CTA, pinned right on desktop (below lg it scrolls with the tabs) */}
          {cta ? (
            <Box className="hidden shrink-0 items-center pl-2 lg:flex">{cta}</Box>
          ) : null}
        </Box>
      </Box>
    </>
  );
}