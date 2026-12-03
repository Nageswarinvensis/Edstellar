"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";

const MARKERS = {
  problem: { icon: CircleAlert, className: "text-red-400", textClassName: "text-ink-muted", strokeWidth: 1.5 },
  solution: { icon: CircleCheck, className: "text-olive", textClassName: "text-ink", strokeWidth: 2 },
};

function PointList({ items, marker }) {
  if (!items?.length) return null;
  const { icon: Icon, className: iconClassName, textClassName, strokeWidth } = MARKERS[marker];

  return (
    <Box as="ul" className="flex flex-col gap-3.25">
      {items.map((item) => (
        <Box
          as="li"
          key={item}
          className={cn("relative pl-6.5 text-[14.5px] leading-[1.55]", textClassName)}
        >
          <Icon
            size={16}
            strokeWidth={strokeWidth}
            aria-hidden="true"
            className={cn("absolute top-[0.2em] left-0", iconClassName)}
          />
          {item}
        </Box>
      ))}
    </Box>
  );
}

function ColumnLabel({ className, children }) {
  return (
    <Text
      as="p"
      className={cn(
        "mb-3.75 font-mono text-[10.5px] font-medium tracking-[0.12em] uppercase",
        className,
      )}
    >
      {children}
    </Text>
  );
}

/** Pointer travel (px) before a press on the strip counts as a drag, not a
 * tab click. */
const DRAG_THRESHOLD = 5;

/**
 * Makes a hidden-scrollbar horizontal strip usable with a mouse: click-drag
 * scrolls it, a vertical wheel scrolls it sideways (until it hits an end, then
 * the page scrolls as normal), and `fade` says which edges have more tabs
 * past them. Touch and trackpads keep their native scrolling.
 */
function useDragScroll() {
  const ref = useRef(null);
  const drag = useRef(null);
  const [fade, setFade] = useState({ start: false, end: false });

  const updateFade = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setFade({ start: el.scrollLeft > 1, end: el.scrollLeft < max - 1 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    function onWheel(event) {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const max = el.scrollWidth - el.clientWidth;
      const atEnd = event.deltaY > 0 ? el.scrollLeft >= max - 1 : el.scrollLeft <= 1;
      if (max <= 0 || atEnd) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    }

    function onPointerDown(event) {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      drag.current = { x: event.clientX, left: el.scrollLeft, moved: false };
    }

    function onPointerMove(event) {
      const state = drag.current;
      if (!state) return;
      const dx = event.clientX - state.x;
      if (!state.moved && Math.abs(dx) < DRAG_THRESHOLD) return;
      state.moved = true;
      el.scrollLeft = state.left - dx;
    }

    function onPointerUp() {
      const state = drag.current;
      drag.current = null;
      if (!state?.moved) return;
      // A drag ends with a click on whichever tab is under the pointer;
      // swallow that click so dragging never switches tabs. The click, if
      // any, fires right after pointerup, so the flag is cleared next tick.
      suppressClick = true;
      setTimeout(() => {
        suppressClick = false;
      }, 0);
    }

    let suppressClick = false;
    function onClickCapture(event) {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
    }

    updateFade();
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("scroll", updateFade, { passive: true });
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("click", onClickCapture, true);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("resize", updateFade);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("scroll", updateFade);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", updateFade);
    };
  }, [updateFade]);

  return { ref, fade };
}

/**
 * Audience's "teams that benefit" body: a department tab strip that swaps
 * the panel below it — heading and lede, the workflow friction each team
 * has today next to how the program helps, then the practice use cases.
 * Kept as the smallest client leaf; every panel is server-rendered (inactive
 * ones `hidden`), so all departments' copy is in the HTML crawlers see.
 *
 * Pill tabs styled like the curriculum focus-filter chips (navy + lime when
 * active) — an underline-only strip didn't read as clickable here.
 *
 * Design: `Teams that Benefit Redesign.html` — `.experience`, `.detail`,
 * `.detail-grid`, `.practice`. Its `<select>` is a tab strip here.
 */
export default function DepartmentTabs({ departments, topic }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const { ref: stripRef, fade } = useDragScroll();

  if (!departments?.length) return null;

  return (
    <Box className="overflow-hidden rounded-2xl border border-ink/12 bg-white">
      <Box className="flex items-center gap-6 border-b border-ink/12 bg-paper px-7.5 py-4.5 max-md:flex-col max-md:items-start max-md:gap-3 max-sm:px-5">
        <Text
          as="span"
          className="flex-none font-mono text-[10.5px] font-medium tracking-[0.12em] text-ink-muted uppercase"
        >
          Explore by Function/Department/Teams
        </Text>

        {/* One row; mouse users drag or wheel it sideways (`useDragScroll`),
            and a fade on either edge shows there are more tabs past it. */}
        <Box className="relative min-w-0 max-w-full">
          <Box
            ref={stripRef}
            role="tablist"
            aria-label="Departments"
            className="no-scrollbar -mx-1 flex max-w-full cursor-grab gap-2 overflow-x-auto px-1 py-0.5 select-none active:cursor-grabbing"
          >
            {departments.map((department, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={department.name}
                  id={`dept-tab-${index}`}
                  type="button"
                  role="tab"
                  title={`Click here to view how ${topic || "this training"} benefits ${department.name}`}
                  aria-selected={isActive}
                  aria-controls={`dept-panel-${index}`}
                  onClick={(event) => {
                    setActiveIndex(index);
                    // Bring a half-hidden tab fully into view.
                    event.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
                  }}
                  className={cn(
                    "flex-none cursor-pointer rounded-full border px-4.5 py-2.25 font-display text-[13.5px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-lime/60",
                    isActive
                      ? "border-navy bg-navy text-lime"
                      : "border-ink/15 bg-white text-ink/65 hover:border-navy hover:text-ink",
                  )}
                >
                  {department.name}
                </button>
              );
            })}
          </Box>
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 -left-1 w-10 bg-linear-to-r from-paper to-transparent transition-opacity duration-200",
              fade.start ? "opacity-100" : "opacity-0",
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 -right-1 w-14 bg-linear-to-l from-paper to-transparent transition-opacity duration-200",
              fade.end ? "opacity-100" : "opacity-0",
            )}
          />
        </Box>
      </Box>

      {departments.map((department, index) => (
        <Box
          key={department.name}
          id={`dept-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`dept-tab-${index}`}
          hidden={index !== activeIndex}
          className="px-7.5 py-10 max-sm:px-5 max-sm:py-7"
        >
          <Box className="flex flex-col gap-3.5 border-b border-ink/10 pb-7.5">
            <Text
              as="p"
              className="max-w-[48ch] font-display text-[22px] leading-[1.25] font-medium tracking-[-0.02em] text-ink"
            >
              {department.heading}
            </Text>
            <Text as="p" className="max-w-[72ch] text-[15px] leading-[1.7] text-ink-muted">
              {department.description}
            </Text>
          </Box>

          <Box className="grid grid-cols-1 gap-6.5 pt-7.5 md:grid-cols-2 md:gap-x-14">
            <Box>
              <ColumnLabel className="text-ink-muted">Workflow friction</ColumnLabel>
              <PointList items={department.challenges} marker="problem" />
            </Box>

            <Box>
              <ColumnLabel className="text-olive">How the program helps</ColumnLabel>
              <PointList items={department.benefits} marker="solution" />
            </Box>

            {department.use_cases?.length ? (
              <Box className="flex flex-col gap-2 md:col-span-2 md:flex-row md:items-center md:gap-4.5">
                <Text
                  as="p"
                  className="flex-none text-[13px] font-semibold text-ink"
                >
                  Practice use cases
                </Text>
                <Box
                  as="ul"
                  className="flex flex-wrap gap-2"
                >
                  {department.use_cases.map((useCase) => (
                    <Box
                      as="li"
                      key={useCase}
                      className="rounded-full bg-blue-50 px-2.75 py-1.5 text-[11px] leading-none font-medium text-blue-600"
                    >
                      {useCase}
                    </Box>
                  ))}
                </Box>
              </Box>
            ) : null}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
