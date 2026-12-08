"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

/**
 * A same-tab `<Link>` that prefetches only on intent — hover, focus or touch —
 * instead of whenever it scrolls into view. For links on every page (the
 * header/footer logo), viewport prefetching downloads the target on every
 * visit, wanted or not. Next's `prefetch={false}` also turns off its own
 * hover prefetch, so this restores that one part by hand.
 */
export default function HoverPrefetchLink({ href, onMouseEnter, onFocus, onTouchStart, ...props }) {
  const router = useRouter();
  const prefetch = () => router.prefetch(href);

  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onMouseEnter={(event) => {
        prefetch();
        onMouseEnter?.(event);
      }}
      onFocus={(event) => {
        prefetch();
        onFocus?.(event);
      }}
      onTouchStart={(event) => {
        prefetch();
        onTouchStart?.(event);
      }}
    />
  );
}
