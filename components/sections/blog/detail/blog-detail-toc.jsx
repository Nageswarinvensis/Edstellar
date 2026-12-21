"use client";

import { useEffect, useState } from "react";
import Reveal from "@/components/common/reveal";

/**
 * The desktop "Content" rail: every `<h2>`/`<h3>` of the article, the one
 * being read highlighted.
 *
 * `items` (`[{ id, text, level }]`) comes from the server (`getBlogPost`'s
 * `toc`), so the links are in the page's HTML for crawlers and audits; this
 * component only adds the highlight, which needs the browser. It used to scan
 * the rendered headings for the list itself, so the list did not exist until
 * JavaScript ran (audit L2). Phones and tablets get `BlogDetailTocMobile`.
 */
export default function BlogDetailToc({ items = [] }) {
  const headings = items;
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const elements = headings
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);
    if (!elements.length) return;

    // Keeps a heading clear of the sticky header when a link jumps to it.
    elements.forEach((heading) => {
      heading.style.scrollMarginTop = "110px";
    });

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-110px 0px -60% 0px",
        threshold: 0,
      },
    );

    elements.forEach((heading) => observer.observe(heading));

    return () => observer.disconnect();
  }, [headings]);

  if (!headings.length) return null;

  return (
    <aside className="toc-wrapper sticky top-24 h-[80vh] w-50 min-w-50 self-start overflow-y-auto">
      <Reveal>
        {/* A sidebar label, not part of the article outline — so a <p>. */}
        <p className="mb-5 text-[18px] font-medium leading-5 text-navy">
          Content
        </p>

        <nav aria-label="Article contents">
          {headings.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              title={`Click here to jump to ${item.text}`}
              className={`block cursor-pointer border-l-2 px-2 py-1.25 text-[12px] leading-4 transition-all ${
                item.level === "h3" ? "ml-3" : ""
              } ${
                activeId === item.id
                  ? "border-l-olive bg-lime/15 text-navy"
                  : "border-transparent text-ink/70 hover:border-l-olive hover:bg-lime/15 hover:text-navy"
              }`}
            >
              {item.text}
            </a>
          ))}
        </nav>
      </Reveal>
    </aside>
  );
}
