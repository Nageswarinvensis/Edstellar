"use client";

import Link from "next/link";
import { format } from "date-fns";
import { ArrowRight, ChevronLeft, ChevronRight, Eye } from "lucide-react";

import { cn } from "@/lib/utils";
import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Reveal from "@/components/common/reveal";
import BlogPostCard from "@/components/common/blog-post-card";
import { Spinner } from "@/components/ui/spinner";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";

/** First page, last page, and a window around the current page — everything
 * else collapses to an "ellipsis" marker so a large `last_page` doesn't render
 * dozens of number buttons. */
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

/** Same pagination look as the domain page's course catalog
 * (components/sections/domain/program.jsx) — small square buttons, navy/lime
 * active state, always-visible prev/next arrows disabled at the edges.
 *
 * With an `href` it is a real link in the HTML (blog listing pages are
 * URLs — TASTE.md §2.5), so crawlers can follow it, but a plain click calls
 * `onClick` like the button does; without one it is a button (search
 * results, category and author pages). A disabled control is never a link. */
function PaginationButton({
  disabled,
  active,
  onClick,
  href,
  title,
  ariaLabel,
  children,
}) {
  const className = cn(
    "flex h-8 w-8 items-center justify-center rounded-[7px] border transition-all duration-200",
    active
      ? "border-[#07182C] bg-[#07182C] text-[#B8F500]"
      : "border-[#D7DADF] bg-white text-[#07182C]",
    disabled
      ? "cursor-not-allowed opacity-40"
      : "cursor-pointer hover:border-[#07182C]",
  );

  // A real link for crawlers and for open-in-new-tab, but a plain click
  // swaps the page in place through `onClick` — no navigation, no reload.
  if (href && !disabled) {
    return (
      <a
        href={href}
        title={title}
        aria-label={ariaLabel}
        aria-current={active ? "page" : undefined}
        className={className}
        onClick={(event) => {
          if (
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          ) {
            return;
          }
          event.preventDefault();
          onClick();
        }}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      title={title}
      aria-label={ariaLabel}
      aria-current={active ? "page" : undefined}
      disabled={disabled}
      onClick={onClick}
      className={className}
    >
      {children}
    </button>
  );
}

/**
 * Post grid + pagination — purely presentational. `BlogPostsPanel` (the
 * state owner, since the search box next to it needs the same
 * `posts`/`pagination` state) passes everything in and reacts to
 * `onPageChange` — or, when it passes `pageHref(n)`, the pagination is
 * links to real page URLs instead. `isHidden(index)`, when passed, marks
 * cards rendered for crawlers but not on the current page.
 */
export default function BlogPosts({
  posts,
  pagination,
  isPending,
  onPageChange,
  pageHref,
  isHidden,
  paginationLabel = "Blog articles pagination",
  searchQuery = "",
  onClearSearch,
  variant = "default",
}) {
  const trimmedQuery = searchQuery.trim();
  const isAuthor = variant === "author";

  return (
    <Box>
      {posts.length === 0 ? (
        trimmedQuery ? (
          <Box className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-ink/15 bg-white p-8">
            <Text as="p" className="text-center text-ink-muted">
              No articles match &quot;{trimmedQuery}&quot;.
            </Text>

            <button
              type="button"
              onClick={onClearSearch}
              className="mt-3 cursor-pointer text-[13px] font-medium text-olive underline underline-offset-2 hover:text-olive/80"
            >
              Clear search
            </button>
          </Box>
        ) : (
          <Text as="p" className="text-center text-ink-muted">
            No published articles yet.
          </Text>
        )
      ) : (
        <Box className="relative">
          {isPending && (
            <Box className="absolute inset-0 z-10 flex items-start justify-center bg-paper/60 pt-24">
              <Spinner className="size-8 text-olive" />
            </Box>
          )}

          <Box
            aria-busy={isPending}
            className={cn(
              "grid grid-cols-1 transition-opacity sm:grid-cols-2",
              isAuthor ? "gap-6" : "gap-8",
              isPending && "opacity-40",
            )}
          >
            {posts.map((post, index) =>
              isAuthor ? (
                // Staggered per card, by column, so a new page of results
                // reveals in reading order.
                <Reveal
                  key={post.slug}
                  delay={(index % 2) + 1}
                  className="h-full"
                  hidden={isHidden?.(index)}
                >
                  <BlogPostCard post={post} />
                </Reveal>
              ) : (
              <Box
                key={post.slug}
                hidden={isHidden?.(index)}
                className="flex flex-col overflow-hidden rounded-lg bg-white shadow-[1px_4px_10px_rgba(0,0,0,0.06)]"
              >
                {post.cover_image && (
                  <Link
                    href={`/blog/${post.slug}`}
                    title={`Click Here to Read ${post.title}`}
                    className="block h-50 flex-none overflow-hidden"
                  >
                    <img decoding="async"
                      src={post.cover_image}
                      alt={post.title}
                      title={post.title}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </Link>
                )}

                <Box className="flex h-full flex-col rounded-b-lg border-b-[6px] border-lime p-6">
                  <Link
                    href={`/blog/${post.slug}`}
                    title={`Click Here to Read ${post.title}`}
                    className="group"
                  >
                    {/* A card title, not a section heading — a <p> styled as the
                        h3 it replaced (display font, weight and tracking are h3
                        defaults in Text). */}
                    <Box className="mb-5 flex items-start justify-between gap-3">
                      <Text
                        as="p"
                        className="font-display text-[20px] leading-tight font-medium tracking-[-0.02em] text-ink transition-colors group-hover:text-olive"
                      >
                        {post.title}
                      </Text>
                      <ArrowRight
                        size={18}
                        aria-hidden="true"
                        className="mt-1 flex-none text-olive"
                      />
                    </Box>
                  </Link>

                  <Box className="mt-auto flex items-end justify-between">
                    {post.published_at ? (
                      <Text as="span" className="text-[12px] text-ink-muted">
                        Updated On:{" "}
                        {format(new Date(post.published_at), "MMMM d, yyyy")}
                      </Text>
                    ) : (
                      <Box as="span" />
                    )}

                    {typeof post.views === "number" && (
                      <Text
                        as="span"
                        className="flex items-center gap-1.5 text-[13px] text-ink-muted"
                        title={`${post.views.toLocaleString("en-US")} views`}
                      >
                        {/* The eye icon is the only visible label, so screen
                            readers get "views" as text (audit L1). */}
                        <Eye size={15} aria-hidden="true" />
                        {post.views.toLocaleString("en-US")}
                        <Text as="span" className="sr-only"> views</Text>
                      </Text>
                    )}
                  </Box>
                </Box>
              </Box>
              ),
            )}
          </Box>
        </Box>
      )}

      {pagination && pagination.last_page > 1 && (
        <Pagination aria-label={paginationLabel} className="mt-15 justify-center">
          <PaginationContent className="flex-wrap gap-1.25">
            <PaginationItem>
              <PaginationButton
                disabled={isPending || pagination.current_page === 1}
                onClick={() => onPageChange(pagination.current_page - 1)}
                href={pageHref?.(pagination.current_page - 1)}
                ariaLabel="Go to previous page"
              >
                <ChevronLeft size={14} strokeWidth={1.5} />
              </PaginationButton>
            </PaginationItem>

            {getPaginationRange(
              pagination.current_page,
              pagination.last_page,
            ).map((n) =>
              typeof n === "number" ? (
                <PaginationItem key={n}>
                  <PaginationButton
                    active={n === pagination.current_page}
                    disabled={isPending}
                    onClick={() => onPageChange(n)}
                    href={pageHref?.(n)}
                    ariaLabel={`Go to page ${n}`}
                  >
                    {n}
                  </PaginationButton>
                </PaginationItem>
              ) : (
                <PaginationItem key={n}>
                  <PaginationEllipsis />
                </PaginationItem>
              ),
            )}

            <PaginationItem>
              <PaginationButton
                disabled={
                  isPending || pagination.current_page === pagination.last_page
                }
                onClick={() => onPageChange(pagination.current_page + 1)}
                href={pageHref?.(pagination.current_page + 1)}
                ariaLabel="Go to next page"
              >
                <ChevronRight size={14} strokeWidth={1.5} />
              </PaginationButton>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </Box>
  );
}
