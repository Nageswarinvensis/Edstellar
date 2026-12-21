"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  X,
} from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import RichHeading from "@/components/common/rich-heading";
import CtaButton from "@/components/common/cta-button";
import { courseDescription, courseUrl } from "@/lib/course-url";
import { approxDuration } from "@/lib/duration";

/** "SAFe (Scaled Agile Framework) Training" →
 * "Click here to view the SAFe (Scaled Agile Framework) training program". */
const programLinkTitle = (name) =>
  name
    ? `Click here to view the ${String(name).replace(/\s+(Corporate\s+)?Training$/i, "")} training program`
    : undefined;

const COURSES_PER_PAGE = 15;

// How many discipline chips show inline (after "All disciplines") before the
// rest collapse behind the "View all topics" modal — roughly two rows on a
// desktop width. The modal always lists every topic.
const INLINE_DISCIPLINE_COUNT = 10;

/**
 * The catalog's courses. With the CMS `courses` component (`courses`,
 * `sub_categories`) it is the live list: each course keeps its CMS fields,
 * gains an absolute `href`, and takes its topic (`discipline`) from
 * `sub_categories` by `sub_category_id`. Its description is the course's own
 * `description` when the CMS sends one, else the matching `programData`
 * course's, else the generic line the CMS uses for courses without copy.
 * Without the `courses` component, the static `programData.catalog.courses`.
 */
function catalogCourses(cms, staticCourses = []) {
  if (!cms?.courses?.length) return staticCourses;

  const topicName = new Map((cms.sub_categories ?? []).map((topic) => [topic.id, topic.name]));
  const descriptionByHref = new Map(staticCourses.map((course) => [course.href, course.description]));

  return cms.courses.map((course) => {
    const href = courseUrl(course.href);
    const topic = topicName.get(course.sub_category_id);
    return {
      ...course,
      href,
      discipline: topic,
      disciplineTags: topic ? [topic] : [],
      description: courseDescription({
        ...course,
        description: course.description || descriptionByHref.get(href),
      }),
    };
  });
}

const paginationButtonBase =
  "flex h-8 w-8 items-center justify-center rounded-[7px] border transition-all duration-200";

const paginationTextBase = "text-[9px] font-medium uppercase tracking-[1px]";

function FilterButton({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        // `max-w-full`, not `shrink-0`: a long topic ("AI for Business
        // Functions: Operations, Procurement & Supply Chain") wraps inside
        // its chip on a phone instead of pushing the page wider than the
        // screen. Wrapped lines get room to breathe below `sm`.
        "max-w-full cursor-pointer rounded-[6px] border px-3 py-1.5 text-left",
        "text-[11px] font-medium leading-none max-sm:leading-[1.3]",
        "transition-all duration-200",
        active
          ? "border-[#07182C] bg-[#07182C] text-[#B8F500]"
          : "border-[#B9BEC5] bg-white text-[#07182C] hover:border-[#07182C]",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

/** "INSTRUCTOR-LED · ON-SITE · VIRTUAL" — bare markup; the grid styles it
 * (`COURSE_GRID`). */
function DeliveryBadge({ delivery, data }) {
  const { instructorLed, separator, onSite, virtual } =
    data.catalog.deliveryBadge;

  const items = [
    delivery?.instructorLed && instructorLed,
    delivery?.onSite && onSite,
    delivery?.virtual && virtual,
  ].filter(Boolean);

  if (!items.length) {
    return null;
  }

  return (
    <span data-d="">
      <span>
        {items.map((item, index) => (
          <span key={item}>
            {index > 0 && <i>{separator}</i>}
            {item}
          </span>
        ))}
      </span>
    </span>
  );
}

function durationLabel(duration, cardData) {
  if (typeof duration === "string") {
    const text = approxDuration(duration);
    return text
      ? text.replace(/\s*Hours?\b/i, ` ${cardData.hoursSuffix}`).toUpperCase()
      : cardData.durationOnRequest;
  }
  if (duration?.type === "request") return cardData.durationOnRequest;
  if (duration?.type === "range" && duration.min !== undefined && duration.max !== undefined) {
    return `~ ${duration.min} - ${duration.max} ${cardData.hoursSuffix}`;
  }
  return null;
}

function Duration({ duration, data }) {
  const durationText = durationLabel(duration, data.catalog.card);

  if (!durationText) {
    return null;
  }

  return (
    <span data-t="">
      <svg aria-hidden="true"><use href="#dp-clock" /></svg>
      {durationText}
    </span>
  );
}

/** One-time icon definitions the cards point at with `<use>`, instead of a
 * full inline SVG drawing in every card. */
function CardIcons() {
  return (
    <svg aria-hidden="true" className="absolute size-0 overflow-hidden">
      <symbol id="dp-arrow" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </g>
      </symbol>
      <symbol id="dp-clock" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6h4" />
        </g>
      </symbol>
    </svg>
  );
}

/**
 * The course grid's styles, written once here for every card instead of on
 * each card's elements: a domain lists up to ~160 cards (most `hidden`, all in
 * the HTML for crawlers), and per-card class lists and inline icons made each
 * card ~2.3 KB of markup for ~150 bytes of text. Cards are bare markup —
 * `[data-card]` (with `[data-proposed]`), `h3`, `p`, `b` (proposed tag),
 * `footer`, `[data-d]` (delivery), `[data-t]` (duration), `[data-r]`
 * (request link) — styled from here. `!` on the `h3 span` rules beats the
 * global unlayered `h3 span` serif-italic accent.
 */
const COURSE_GRID = [
  "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
  // Card
  "*:flex *:h-full *:min-h-[142px] *:flex-col *:overflow-hidden *:rounded-[12px] *:border *:border-[#D7DADF] *:bg-white *:p-4 *:transition-all *:duration-300",
  "[&>*:hover]:-translate-y-0.75 [&>*:hover]:shadow-[0_12px_30px_rgba(7,24,44,0.09)]",
  "[&>[data-proposed]]:border-dashed [&>[data-proposed]]:bg-paper-warm [&>[data-proposed]:hover]:border-[#0A1628]",
  // Proposed tag
  "[&_b]:mb-1.25 [&_b]:self-start [&_b]:rounded-lg [&_b]:bg-lime [&_b]:px-1.5 [&_b]:py-0.5 [&_b]:font-body [&_b]:text-[10px] [&_b]:font-bold [&_b]:uppercase [&_b]:tracking-[0.5px] [&_b]:text-[#0A1628]",
  // Title, last word + arrow kept together
  "[&_h3]:font-display [&_h3]:text-[15px] [&_h3]:leading-[1.2] [&_h3]:font-medium [&_h3]:tracking-[-0.25px] [&_h3]:break-words [&_h3]:hyphens-none [&_h3]:text-[#07182C] [&_h3:hover]:underline",
  "[&_h3_span]:whitespace-nowrap [&_h3_span]:font-display! [&_h3_span]:font-medium! [&_h3_span]:not-italic!",
  "[&_h3_svg]:ml-1 [&_h3_svg]:inline-block [&_h3_svg]:size-3.5 [&_h3_svg]:align-[-0.1em] [&_h3_svg]:transition-transform [&_h3_svg]:duration-200 [&>*:hover_h3_svg]:translate-x-0.75",
  // Description
  "[&_p]:mt-1.25 [&_p]:mb-4 [&_p]:line-clamp-2 [&_p]:font-body [&_p]:text-[11px] [&_p]:leading-[1.45] [&_p]:break-words [&_p]:hyphens-none [&_p]:text-ink-muted",
  // Footer row: delivery (or duration) left, duration (or request link) right
  "[&_footer]:mt-auto [&_footer]:flex [&_footer]:items-center [&_footer]:justify-between [&_footer]:gap-3 [&_footer]:border-t [&_footer]:border-[#E0E2E5] [&_footer]:pt-3",
  "[&_[data-d]]:flex [&_[data-d]]:items-center [&_[data-d]]:gap-1.25 [&_[data-d]]:font-body [&_[data-d]]:text-[8px] [&_[data-d]]:font-semibold [&_[data-d]]:tracking-[1px] [&_[data-d]]:break-words [&_[data-d]]:text-[#07182C] [&_[data-d]]:uppercase",
  "[&_[data-d]]:before:size-1.25 [&_[data-d]]:before:shrink-0 [&_[data-d]]:before:rounded-full [&_[data-d]]:before:bg-olive [&_[data-d]]:before:content-['']",
  "[&_[data-d]_i]:mx-1 [&_[data-d]_i]:not-italic",
  "[&_[data-t]]:flex [&_[data-t]]:items-center [&_[data-t]]:gap-1.75 [&_[data-t]]:font-body [&_[data-t]]:text-[10px] [&_[data-t]]:font-medium [&_[data-t]]:tracking-[1.3px] [&_[data-t]]:break-words [&_[data-t]]:text-ink-muted [&_[data-t]]:uppercase",
  "[&_[data-t]_svg]:size-3 [&_[data-t]_svg]:shrink-0 [&_[data-t]_svg]:text-[#7A818A]",
  "[&_[data-r]]:flex [&_[data-r]]:shrink-0 [&_[data-r]]:items-center [&_[data-r]]:gap-1 [&_[data-r]]:font-mono [&_[data-r]]:text-[9px] [&_[data-r]]:font-medium [&_[data-r]]:tracking-[0.5px] [&_[data-r]]:text-[#07182C] [&_[data-r]]:uppercase",
  "[&_[data-r]_svg]:size-[13px] [&_[data-r]_svg]:transition-transform [&_[data-r]_svg]:duration-200 [&>*:hover_[data-r]_svg]:translate-x-0.75",
].join(" ");

function CourseCard({ course, data, hidden }) {
  const cardData = data.catalog.card;
  const title = course.title?.trim() ?? "";
  const lastSpace = title.lastIndexOf(" ");
  const titleHead = title.slice(0, lastSpace + 1);
  const titleTail = title.slice(lastSpace + 1);
  const linkTitle = programLinkTitle(course.title);

  // Styled by `COURSE_GRID` on the grid around it.
  return (
    <div data-card="" data-proposed={course.proposed ? "" : undefined} hidden={hidden}>
      {/* The topic is not shown on the card (it is the catalog's filter);
          only a proposed program carries a tag here. */}
      {course.proposed && <b>{cardData.proposedLabel}</b>}

      <a href={course.href} title={linkTitle}>
        <h3>
          {titleHead}
          {/* The arrow is glued to the last word so it never wraps onto a
              line by itself. */}
          <span>
            {titleTail}
            <svg aria-hidden="true"><use href="#dp-arrow" /></svg>
          </span>
        </h3>
      </a>

      <p>{course.description}</p>

      <footer>
        {/* Delivery modes bottom-left, duration bottom-right. A proposed
            program has no delivery modes yet, so it keeps its "Request
            program" link instead. */}
        {course.proposed ? (
          <>
            <Duration duration={course.duration} data={data} />
            <a data-r="" href={course.href} title={linkTitle}>
              {cardData.requestProgram}
              <svg aria-hidden="true"><use href="#dp-arrow" /></svg>
            </a>
          </>
        ) : (
          <>
            <DeliveryBadge delivery={course.delivery ?? data.defaultDelivery} data={data} />
            <Duration duration={course.duration} data={data} />
          </>
        )}
      </footer>
    </div>
  );
}

function PaginationButton({ disabled, active, onClick, children, ariaLabel }) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-current={active ? "page" : undefined}
      disabled={disabled}
      onClick={onClick}
      className={[
        paginationButtonBase,
        active
          ? "border-[#07182C] bg-[#07182C] text-[#B8F500]"
          : "border-[#D7DADF] bg-white text-[#07182C]",
        disabled
          ? "cursor-not-allowed opacity-40"
          : "hover:border-[#07182C] cursor-pointer",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function getPaginationRange(current, total) {
  const range = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) range.push("ellipsis-start");
  for (let n = start; n <= end; n++) range.push(n);
  if (end < total - 1) range.push("ellipsis-end");
  if (total > 1) range.push(total);

  return range;
}

function Pagination({ currentPage, totalPages, onPageChange, data }) {
  const paginationData = data.catalog.pagination;

  const handlePageChange = (page) => {
    onPageChange(page);

    requestAnimationFrame(() => {
      document.getElementById("by-topic")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const range = getPaginationRange(currentPage, totalPages);

  return (
    <nav
      aria-label={paginationData.label ?? "Program pages"}
      className="mt-3.5 flex flex-wrap items-center justify-center gap-1.25"
    >
      <PaginationButton
        ariaLabel={paginationData.previous}
        disabled={currentPage === 1}
        onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
      >
        <ChevronLeft size={14} strokeWidth={1.5} />
      </PaginationButton>

      {range.map((n) =>
        typeof n === "number" ? (
          <PaginationButton
            key={n}
            ariaLabel={`${paginationData.page ?? "Page"} ${n}`}
            active={currentPage === n}
            onClick={() => handlePageChange(n)}
          >
            {n}
          </PaginationButton>
        ) : (
          // Visual gap only: screen readers skip it and hear the page numbers.
          <span
            key={n}
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center text-[14px] text-ink-muted"
          >
            &hellip;
          </span>
        ),
      )}

      <PaginationButton
        ariaLabel={paginationData.next}
        disabled={currentPage === totalPages}
        onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
      >
        <ChevronRight size={14} strokeWidth={1.5} />
      </PaginationButton>
    </nav>
  );
}

/**
 * "All program topics" overflow drawer for the discipline filter. A right-side
 * slide-in panel (same layout as `BundleDrawer` in sections/domain/bundles.jsx)
 * listing every topic (plus "All disciplines") as outlined rows. Selecting a
 * row filters the catalog and closes the drawer; the × button, a click on the
 * backdrop and Escape also close it. Body scroll is locked while open, and a
 * short slide-out transition runs before unmount.
 */
function TopicsModal({
  title,
  subtitle,
  allLabel,
  disciplines,
  selected,
  onSelect,
  onClose,
}) {
  const [shown, setShown] = useState(false);

  // Slide out, then hand control back to the parent (which unmounts us).
  const close = useCallback(() => {
    setShown(false);
    const id = window.setTimeout(onClose, 320);
    return () => window.clearTimeout(id);
  }, [onClose]);

  // Slide in on the frame after mount.
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Close on Escape.
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [close]);

  // Lock body scroll while open.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // "All disciplines" first (clears the filter), then every topic.
  const rows = [{ label: allLabel, value: null }].concat(
    disciplines.map((discipline) => ({ label: discipline, value: discipline })),
  );

  return (
    <>
      {/* Backdrop */}
      <Box
        onClick={close}
        className={[
          "fixed inset-0 z-[1300] bg-navy/50 backdrop-blur-[2px] transition-opacity duration-300",
          shown ? "opacity-100" : "opacity-0",
        ].join(" ")}
      />

      {/* Right-side panel */}
      <Box
        as="aside"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={[
          "fixed inset-y-0 right-0 z-[1301] flex w-[min(600px,94vw)] flex-col bg-white",
          "shadow-[-24px_0_60px_rgba(5,13,26,0.26)]",
          "transition-transform duration-[360ms] ease-[cubic-bezier(.4,0,.1,1)]",
          shown ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-[18px] top-[18px] z-[4] grid size-10 cursor-pointer place-items-center rounded-[10px] border border-ink/12 bg-white text-ink transition-colors duration-200 hover:bg-paper-warm"
        >
          <X size={18} strokeWidth={1.7} aria-hidden="true" />
        </button>

        {/* Header */}
        <Box className="flex-none border-b border-ink/12 px-[34px] pb-[22px] pt-[34px]">
          <Text
            as="h3"
            className="mb-2 pr-10 font-display text-[22px] font-medium leading-[1.2] tracking-[-0.02em] text-ink"
          >
            {title}
          </Text>

          {subtitle ? (
            <Text as="p" className="mb-0 text-[14.5px] leading-[1.55] text-ink-muted">
              {subtitle}
            </Text>
          ) : null}
        </Box>

        {/* Rows — two columns, with "All disciplines" spanning the full width */}
        <Box className="grid flex-1 grid-cols-1 content-start gap-2.5 overflow-y-auto overscroll-contain px-[34px] pb-7 pt-6 sm:grid-cols-2">
          {rows.map((row) => {
            const active = selected === row.value;

            return (
              <button
                key={row.label}
                type="button"
                onClick={() => onSelect(row.value)}
                className={[
                  "flex cursor-pointer items-center justify-between gap-2 rounded-[10px] border px-3.5 py-[12px] text-left",
                  "text-[12px] font-medium leading-[1.3] transition-colors duration-200",
                  row.value === null ? "sm:col-span-2" : "",
                  active
                    ? "border-[#07182C] bg-[#07182C] text-[#B8F500]"
                    : "border-ink/12 bg-white text-[#07182C] hover:border-ink hover:bg-paper-warm",
                ].join(" ")}
              >
                <span className="min-w-0 flex-1">{row.label}</span>

                {active ? (
                  <Check
                    size={15}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="flex-none"
                  />
                ) : null}
              </button>
            );
          })}
        </Box>
      </Box>
    </>
  );
}

export default function Program({ data, courses: cmsCourses }) {
  const [selectedDiscipline, setSelectedDiscipline] = useState(null);

  const [topicsOpen, setTopicsOpen] = useState(false);

  const [search, setSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const courses = useMemo(
    () => catalogCourses(cmsCourses, data?.catalog?.courses),
    [cmsCourses, data?.catalog?.courses],
  );

  /*
   * DISCIPLINE
   * Generated from course disciplineTags.
   */
  const disciplines = useMemo(() => {
    // The CMS topic list, in its own order, when it sends one.
    if (cmsCourses?.sub_categories?.length) {
      return cmsCourses.sub_categories
        .filter((topic) => topic.course_count > 0)
        .map((topic) => topic.name);
    }

    const unique = new Set();

    courses.forEach((course) => {
      course.disciplineTags?.forEach((tag) => {
        if (tag) {
          unique.add(tag);
        }
      });
    });

    return Array.from(unique);
  }, [cmsCourses?.sub_categories, courses]);

  /*
   * DISCIPLINE + SEARCH
   */
  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesDiscipline =
        !selectedDiscipline ||
        course.disciplineTags?.includes(selectedDiscipline);

      if (!matchesDiscipline) {
        return false;
      }

      if (!query) {
        return true;
      }

      const searchableText = [
        course.title,
        course.description,
        course.discipline,
        ...(course.disciplineTags || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [courses, search, selectedDiscipline]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCourses.length / COURSES_PER_PAGE),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  // Every page's cards are rendered, not just the current page's: the cards
  // off the current page get `hidden`. That puts pages 2, 3, 4… in the server
  // HTML, so crawlers reading the page source see every course link, and
  // paging only toggles visibility.
  const pageStart = (safeCurrentPage - 1) * COURSES_PER_PAGE;
  const isOnPage = (index) =>
    index >= pageStart && index < pageStart + COURSES_PER_PAGE;

  const handleDisciplineChange = (discipline) => {
    setSelectedDiscipline(discipline);
    setCurrentPage(1);
  };

  // Listen for topic-card clicks from the Topics section above.
  useEffect(() => {
    function onFilterTopic(event) {
      const name = event.detail;
      if (name && disciplines.includes(name)) {
        handleDisciplineChange(name);
      }
    }
    window.addEventListener("domain:filter-topic", onFilterTopic);
    return () => window.removeEventListener("domain:filter-topic", onFilterTopic);
  }, [disciplines]);

  // Selecting a topic in the modal filters the catalog and closes the modal.
  const handleTopicSelect = (discipline) => {
    handleDisciplineChange(discipline);
    setTopicsOpen(false);
  };

  // Keep the inline chips to roughly two rows; the rest live in the modal. When
  // the current filter is a collapsed topic, surface it inline so the active
  // selection is always visible without opening the modal.
  const hasOverflow = disciplines.length > INLINE_DISCIPLINE_COUNT;
  const inlineDisciplines = useMemo(() => {
    if (!hasOverflow) return disciplines;

    const shown = disciplines.slice(0, INLINE_DISCIPLINE_COUNT);
    if (selectedDiscipline && !shown.includes(selectedDiscipline)) {
      shown[shown.length - 1] = selectedDiscipline;
    }
    return shown;
  }, [disciplines, hasOverflow, selectedDiscipline]);

  const hiddenCount = disciplines.length - INLINE_DISCIPLINE_COUNT;

  const filterLabels = data?.filters ?? {};
  const viewAllLabel = filterLabels.viewAllTopics || "View all topics";
  const topicsTitle = filterLabels.allTopicsTitle || "All program topics";
  const topicsSubtitle = (
    filterLabels.allTopicsSubtitle || "Browse all {count} topics available."
  ).replace("{count}", String(disciplines.length));

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setCurrentPage(1);
  };

  const showingStart =
    filteredCourses.length === 0
      ? 0
      : (safeCurrentPage - 1) * COURSES_PER_PAGE + 1;

  const showingEnd =
    filteredCourses.length === 0
      ? 0
      : Math.min(safeCurrentPage * COURSES_PER_PAGE, filteredCourses.length);

  if (!data?.catalog) return null;

  return (
    <Section id="by-topic" className="bg-paper">
      <Box>
        {/* ================= HEADER ================= */}
        <Box>
          <RichHeading
            as="h2"
            heading={data.heading}
            className="max-w-200 text-balance font-medium tracking-[-1.8px] text-ink"
            emphasisClassName="font-serif font-normal tracking-[-1px]"
          />

          {data.description ? (
            <Text
              as="p"
              className="mt-3 max-w-125 text-[12px] leading-[1.45] text-ink-muted"
            >
              {data.description}
            </Text>
          ) : null}
        </Box>

        {/* ================= FILTERS ================= */}
        <Box className="mt-5">
          {/* ================= DISCIPLINE ================= */}
          {/* No visible label — the group is named for screen readers only. */}
          <Box
            role="group"
            aria-label="Discipline"
            className="flex flex-col gap-2.5 md:flex-row md:items-center"
          >
            <Box className="flex flex-col gap-2.5">
              <Box className="flex flex-wrap gap-1.5">
                <FilterButton
                  active={!selectedDiscipline}
                  onClick={() => handleDisciplineChange(null)}
                >
                  {data.filters.allDisciplines}
                </FilterButton>

                {inlineDisciplines.map((discipline) => (
                  <FilterButton
                    key={discipline}
                    active={selectedDiscipline === discipline}
                    onClick={() => handleDisciplineChange(discipline)}
                  >
                    {discipline}
                  </FilterButton>
                ))}
              </Box>

              {hasOverflow ? (
                <button
                  type="button"
                  onClick={() => setTopicsOpen(true)}
                  className="group inline-flex w-fit cursor-pointer items-center gap-1 text-[12px] font-semibold text-navy transition-colors duration-200 hover:text-ink"
                >
                  {viewAllLabel} ({hiddenCount} more)
                  <ChevronDown
                    size={14}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-y-0.5"
                  />
                </button>
              ) : null}
            </Box>
          </Box>
        </Box>

        {/* ================= DIVIDER ================= */}
        <Box className="my-3 h-px w-full bg-[#D7DADF]" />

        {/* ================= CATALOG TOP BAR ================= */}
        <Box className="mb-2.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <Text
            as="p"
            className="text-[10px] font-medium uppercase tracking-[1.4px] text-ink-muted"
          >
            {search.trim() && filteredCourses.length === 0 ? (
              <>No Programs matched &quot;{search.trim()}&quot; in this Selection</>
            ) : (
              <>
                {data.catalog.showingLabel} {showingStart}–{showingEnd}{" "}
                {data.catalog.ofLabel} {filteredCourses.length}
                {search.trim() ? (
                  <> matching for &quot;{search.trim()}&quot;</>
                ) : null}{" "}
                <span className="mx-1.25 text-link-muted">·</span>{" "}
                <a
                  href="#by-topic"
                  className={[
                    "text-link-muted",
                    "tracking-[1px]",
                    "underline underline-offset-[3px]",
                    "transition-colors duration-200",
                    "hover:text-[#07182C]",
                    "hover:cursor-pointer",
                  ].join(" ")}
                >
                  {courses.length || data.catalog.courseCount} {data.catalog.liveCatalogLabel}
                </a>
              </>
            )}
          </Text>

          {/* ================= SEARCH ================= */}
          <Box className="relative w-full sm:w-59">
            <Search
              size={14}
              strokeWidth={1.5}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
            />

            <input
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder={data.catalog.searchPlaceholder}
              // The placeholder disappears on typing; this keeps a name.
              aria-label={data.catalog.searchPlaceholder || "Search programs"}
              className={[
                "h-8.5 w-full rounded-[8px]",
                "border border-[#BFC4CA]",
                "bg-white pl-7.5 pr-8",
                "text-[11px] text-ink",
                "outline-none",
                "placeholder:text-[#89909A]",
                "focus:border-ink",
                "[&::-webkit-search-cancel-button]:appearance-none",
                "[&::-webkit-search-decoration]:appearance-none",
              ].join(" ")}
            />

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
                }}
                className={[
                  "absolute right-1.5 top-1/2",
                  "flex h-5 w-5 -translate-y-1/2",
                  "items-center justify-center",
                  "rounded-full",
                  "bg-paper-warm",
                  "text-ink-muted",
                  "transition-all duration-200",
                  "hover:bg-ink",
                  "hover:text-[#B8F500]",
                  "hover:cursor-pointer",
                ].join(" ")}
              >
                <span className="text-[16px] font-medium leading-none">×</span>
              </button>
            )}
          </Box>
        </Box>

        {/* ================= COURSES ================= */}
        <CardIcons />
        {filteredCourses.length > 0 ? (
          <Box className={COURSE_GRID}>
            {filteredCourses.map((course, index) => (
              <CourseCard
                // `href`, not `id`: course ids are not sent to the browser
                // (see the domain page template), and each link is unique.
                key={course.href}
                course={course}
                data={data}
                hidden={!isOnPage(index)}
              />
            ))}
          </Box>
        ) : (
          <Box className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[#D7DADF] bg-white p-8">
            <Text
              as="p"
              className="mb-4.5 max-w-137.5 text-center text-[12px] text-ink-muted"
            >
              {data.catalog.noResults}
            </Text>

            {data.catalog.actions?.map((action) => (
              <CtaButton
                key={action.label}
                variant={action.variant}
                arrow
                render={<a href={action.href} />}
              >
                {action.label}
              </CtaButton>
            ))}
          </Box>
        )}

        {/* ================= PAGINATION ================= */}
        {filteredCourses.length > COURSES_PER_PAGE && (
          <Pagination
            currentPage={safeCurrentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            data={data}
          />
        )}
      </Box>

      {/* ================= ALL TOPICS MODAL ================= */}
      {topicsOpen ? (
        <TopicsModal
          title={topicsTitle}
          subtitle={topicsSubtitle}
          allLabel={data.filters.allDisciplines}
          disciplines={disciplines}
          selected={selectedDiscipline}
          onSelect={handleTopicSelect}
          onClose={() => setTopicsOpen(false)}
        />
      ) : null}
    </Section>
  );
}
