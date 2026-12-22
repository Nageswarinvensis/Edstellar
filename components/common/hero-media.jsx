import Box from "@/components/ui/Box";
import { cn } from "@/lib/utils";

/**
 * The hero visual.
 *
 * Design: `.hero-photo` / `.hero-vid`. Three distinct behaviours:
 *   <768px       hidden entirely — the design drops it on phones/small tablets
 *   768–1140px   a 280px block above the copy, faded out at the bottom
 *   ≥1141px      absolutely positioned, bleeding off the right viewport edge
 *                and masked in from the left so the copy stays readable
 *
 * Positioned against the hero <header> (which is `relative`), NOT the grid —
 * the design's `left: calc(22% + 56px)` is a percentage of the full hero width.
 * Do not add `relative` to the grid wrapper or these offsets shift.
 *
 * `top-0`/`bottom-0`, not a negative inset: the hero section needs
 * `overflow-hidden` (not just `overflow-x-hidden`) so the right-edge bleed
 * doesn't cause a horizontal scrollbar. A negative top/bottom here would get
 * clipped by that same `overflow-hidden`, cutting the image at the section
 * boundary instead of bleeding past it.
 *
 * `video` wins over `image` when both are supplied. With neither, a tonal
 * placeholder renders so layout and spacing are still reviewable.
 */
const DESKTOP_MEDIA = "(min-width: 768px)";
const BLANK_PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAACH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

function HeroMedia({ image, video, alt = "", poster, className }) {
  const hasMedia = Boolean(video || image);

  // The hero image is the LCP candidate on tablet and desktop, so preload it
  // there — and only there. `next/image`'s `priority` preload has no media
  // query, which made phones download an image they never show.
  //
  // A `<link>` element, not `react-dom`'s `preload()`: `preload()` travels as
  // a hint in the page's RSC payload, and the browser acts on it whenever
  // that payload arrives — including when `<Link>` merely *prefetches* the
  // page. A course page prefetching its menu and related links downloaded
  // ~19 other pages' hero images (~1.4 MB on desktop, Dec 2026). A `<link>`
  // only takes effect when the page is actually rendered; React hoists it
  // into `<head>` as before.
  const preloadLink =
    image && !video ? (
      <link
        rel="preload"
        as="image"
        href={image}
        media={DESKTOP_MEDIA}
        fetchPriority="high"
      />
    ) : null;

  return (
    <>
      {preloadLink}
      <Box
        // The image names itself through its <img alt>; a role="img" label
        // here only repeated it. A video has no alt, so its box is labelled.
        role={video ? "img" : undefined}
        aria-label={video ? alt : undefined}
        aria-hidden={hasMedia ? undefined : "true"}
        className={cn(
          "hidden",
          "md:mb-1.5 md:block md:h-70 md:w-full md:overflow-hidden md:rounded-[14px] md:hero-mask-y",
          "lg:pointer-events-none lg:absolute lg:top-0 lg:bottom-0 lg:left-[calc(26%+56px)] lg:right-[calc(50%-50vw-20px)] lg:z-0 lg:mb-0 lg:h-auto lg:w-auto lg:rounded-none lg:hero-mask-x lg:bg-cover",
          className,
        )}
      >
        {video ? (
          <video
            className="absolute inset-0 block size-full object-cover object-right"
            autoPlay
            muted
            playsInline
            preload="auto"
            poster={poster || undefined}
            aria-hidden="true"
          >
            <source src={video} type="video/mp4" />
          </video>
        ) : image ? (
          // `<picture>` so phones, where this box is hidden, never fetch the
          // image: below 768px the <img> falls back to a 1×1 blank pixel.
          <picture>
            <source media={DESKTOP_MEDIA} srcSet={image} />
            <img
              src={BLANK_PIXEL}
              // No `title` (it only repeated the alt) and no fetchPriority
              // here: the <link rel="preload"> above already fetches the
              // desktop image at high priority, and on phones this <img> is
              // the blank pixel, which a priority hint does nothing for.
              alt={alt}
              decoding="async"
              className="absolute inset-0 size-full object-cover object-right"
            />
          </picture>
        ) : (
          <Box className="size-full bg-[linear-gradient(135deg,var(--color-navy)_0%,var(--color-navy-soft)_55%,var(--color-paper-cream)_100%)] opacity-90" />
        )}
      </Box>
    </>
  );
}

export default HeroMedia;
