"use client";

import { useEffect, useRef } from "react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import styles from "@/components/sections/course/v3/course-tools.module.css";
import { cn } from "@/lib/utils";

const NS = "http://www.w3.org/2000/svg";

/**
 * The interactive part of "The Tools Your Team Works in Hands-On": the
 * filter pills, the tool tiles, the wires from every tile into the workflow
 * node, and the node's readout. A port of the course design's script:
 *
 * - Wires: every visible tile gets a soft S-curve to the node, with a lime
 *   dash travelling along it (stroke-dashoffset on pathLength=100).
 * - Filter: leavers shrink out, stayers glide to their new cells (FLIP),
 *   enterers grow in.
 * - Hover / focus lights one wire and shows that tool's note in the node.
 * - Entrance: tiles rise in a staggered wave the first time they scroll in;
 *   loops pause off screen. Reduced motion: instant filter, static wires.
 *
 * The whole card (heading, lead, every tile and note) is in the prerendered
 * HTML; the script only toggles `hidden`, state classes and the readout, so
 * React never re-renders here.
 */
export default function CourseToolsExplorer({ data, standalone = false }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const stage = root.querySelector("[data-tools-stage]");
    const svg = root.querySelector("[data-tools-wires]");
    const grid = root.querySelector("[data-tools-grid]");
    const ring = root.querySelector("[data-tools-ring]");
    const out = root.querySelector("[data-tools-readout]");
    const status = root.querySelector("[data-tools-status]");
    const items = [...grid.children];
    const btns = [...root.querySelectorAll("[data-filter]")];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let summary = out.textContent;
    let current = "all";
    const cleanups = [];
    const listen = (el, type, fn) => {
      el.addEventListener(type, fn);
      cleanups.push(() => el.removeEventListener(type, fn));
    };

    if (!reduce) root.classList.add("has-motion");

    svg.replaceChildren();
    const wires = items.map((li, i) => {
      const line = document.createElementNS(NS, "path");
      const dash = document.createElementNS(NS, "path");
      line.setAttribute("class", "wire");
      dash.setAttribute("class", "dash");
      line.setAttribute("pathLength", "100");
      dash.setAttribute("pathLength", "100");
      dash.style.animationDelay = `${((i % 6) * 0.42).toFixed(2)}s`;
      svg.append(line, dash);
      return { li, btn: li.querySelector("button"), line, dash };
    });

    function draw() {
      const r = stage.getBoundingClientRect();
      if (!r.width) return;
      svg.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`);
      const n = ring.getBoundingClientRect();
      const nx = n.left + n.width / 2 - r.left;
      const ny = n.top + n.height / 2 - r.top;
      // Below the grid (narrow screens) the curves run vertically.
      const below = n.top >= grid.getBoundingClientRect().bottom - 1;
      for (const w of wires) {
        const vis = !w.li.hidden && !w.li.classList.contains("is-leaving");
        w.line.classList.toggle("off", !vis);
        w.dash.classList.toggle("off", !vis);
        if (!vis) continue;
        const b = w.li.getBoundingClientRect();
        const sx = b.left + b.width / 2 - r.left;
        const sy = b.top + b.height / 2 - r.top;
        let d;
        if (below) {
          const my = sy + (ny - sy) * 0.55;
          d = `M${sx} ${sy}C${sx} ${my} ${nx} ${my} ${nx} ${ny}`;
        } else {
          const mx = sx + (nx - sx) * 0.55;
          d = `M${sx} ${sy}C${mx} ${sy} ${mx} ${ny} ${nx} ${ny}`;
        }
        w.line.setAttribute("d", d);
        w.dash.setAttribute("d", d);
      }
    }

    /** Redraw every frame for `ms`, so wires follow tiles while they move. */
    let frame = 0;
    function follow(ms) {
      const end = performance.now() + ms;
      cancelAnimationFrame(frame);
      const tick = () => {
        draw();
        if (performance.now() < end) frame = requestAnimationFrame(tick);
      };
      tick();
    }

    function setActive(w) {
      for (const x of wires) {
        x.line.classList.toggle("on", x === w);
        x.btn.classList.toggle("is-on", x === w);
      }
      if (w) {
        const b = document.createElement("b");
        b.textContent = w.btn.dataset.name;
        out.replaceChildren(b, document.createTextNode(w.btn.dataset.note));
      } else {
        out.textContent = summary;
      }
    }

    for (const w of wires) {
      listen(w.btn, "mouseenter", () => setActive(w));
      listen(w.btn, "focus", () => setActive(w));
      listen(w.btn, "click", () => setActive(w));
      listen(w.btn, "mouseleave", () => {
        if (document.activeElement !== w.btn) setActive(null);
      });
      listen(w.btn, "blur", () => setActive(null));
    }

    function filter(btn) {
      const g = btn.dataset.filter;
      if (g === current) return;
      current = g;
      for (const b of btns) {
        const on = b === btn;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      }
      summary = btn.dataset.note;
      setActive(null);
      const match = (li) => g === "all" || li.dataset.g === g;
      status.textContent = `Showing ${items.filter(match).length} tools: ${btn.dataset.label}`;

      if (reduce || !grid.animate) {
        for (const li of items) li.hidden = !match(li);
        draw();
        return;
      }

      // 1. Leavers shrink out where they stand.
      const leavers = items.filter((li) => !li.hidden && !match(li));
      for (const li of leavers) li.classList.add("is-leaving");
      draw();
      const outs = leavers.map(
        (li) =>
          li.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.6)" }], {
            duration: 220,
            easing: "ease-in",
            fill: "forwards",
          }).finished,
      );

      Promise.all(outs).then(() => {
        // The pill clicked again before this finished: let the newer one win.
        if (current !== g) return;
        // 2. FLIP the stayers; enterers grow in.
        const stayers = items.filter((li) => !li.hidden && match(li));
        const before = new Map(stayers.map((li) => [li, li.getBoundingClientRect()]));
        for (const li of items) {
          li.classList.remove("is-leaving");
          for (const a of li.getAnimations()) a.cancel();
          li.hidden = !match(li);
        }
        stayers.forEach((li, k) => {
          const a = before.get(li);
          const b = li.getBoundingClientRect();
          const dx = a.left - b.left;
          const dy = a.top - b.top;
          if (dx || dy) {
            li.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], {
              duration: 480,
              easing: "cubic-bezier(.45,0,.25,1)",
              delay: k * 12,
            });
          }
        });
        items
          .filter((li) => match(li) && !before.has(li))
          .forEach((li, k) => {
            li.animate([{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }], {
              duration: 420,
              easing: "cubic-bezier(.2,.8,.2,1)",
              delay: 60 + k * 30,
              fill: "backwards",
            });
          });
        follow(800);
      });
    }
    for (const b of btns) listen(b, "click", () => filter(b));

    // Entrance wave, and loops only while the panel is on screen.
    let io;
    if (!reduce && "IntersectionObserver" in window) {
      root.classList.add("is-pre");
      let entered = false;
      io = new IntersectionObserver(
        (es) => {
          const on = es[0].isIntersecting;
          root.classList.toggle("is-live", on);
          if (on && !entered) {
            entered = true;
            root.classList.remove("is-pre");
            items.forEach((li, k) => {
              li.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], {
                duration: 500,
                easing: "cubic-bezier(.2,.8,.2,1)",
                delay: k * 35,
                fill: "backwards",
              });
            });
            follow(500 + items.length * 35 + 100);
          }
        },
        { threshold: 0.1 },
      );
      io.observe(grid);
    }

    const ro = new ResizeObserver(draw);
    ro.observe(stage);
    document.fonts?.ready.then(draw);
    draw();

    return () => {
      cleanups.forEach((fn) => fn());
      io?.disconnect();
      ro.disconnect();
      cancelAnimationFrame(frame);
      root.classList.remove("has-motion", "is-pre", "is-live");
    };
  }, []);

  const filters = [
    { key: "all", label: data.all_label || "All", note: data.all_note, count: data.items.length },
    ...data.groups.map((g) => ({ ...g, count: data.items.filter((it) => it.group === g.key).length })),
  ].filter((f) => f.count);

  return (
    <Box ref={rootRef} className={cn(styles.tools, standalone && styles.standalone)}>
      {/* An h3 under the frameworks section's h2; the section's own heading
          when it stands alone. */}
      <Text as={standalone ? "h2" : "h3"} className={styles.heading}>
        {data.heading}
      </Text>
      {data.lead && <Text as="p" className={styles.lead}>{data.lead}</Text>}
      <Box className={styles.filters} role="group" aria-label="Filter tools by type">
        {filters.map((f, i) => (
          <button
            key={f.key}
            type="button"
            className={`${styles.filter}${i === 0 ? " is-on" : ""}`}
            data-filter={f.key}
            data-label={f.label}
            data-note={f.note}
            aria-pressed={i === 0}
          >
            {f.label} <span className={styles.count}>{f.count}</span>
          </button>
        ))}
      </Box>

      <Box className={styles.stage} data-tools-stage>
        <svg className={styles.wires} data-tools-wires aria-hidden="true" focusable="false" />
        <ul className={styles.tiles} data-tools-grid aria-label="Tools covered in the labs">
          {data.items.map((it) => (
            <li key={`${it.group}-${it.name}`} data-g={it.group}>
              <button
                type="button"
                className={styles.tile}
                data-name={it.name}
                data-note={it.note}
                aria-label={`${it.full_name || it.name}, ${it.maker}. ${it.note}`}
              >
                <span className={styles.logo}>
                  {it.logo_svg ? (
                    <svg
                      className={styles.logoSvg}
                      viewBox={it.logo_viewbox || "0 0 24 24"}
                      aria-hidden="true"
                      focusable="false"
                      // Trusted local markup: the tool's mark from the course design.
                      dangerouslySetInnerHTML={{ __html: it.logo_svg }}
                    />
                  ) : (
                    <span className={styles.mono}>{it.mono}</span>
                  )}
                </span>
                <span className={styles.tileText}>
                  <b className={styles.tileName}>{it.name}</b>
                  <small className={styles.tileMaker}>{it.maker}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <Box className={styles.flow}>
          <Box className={styles.ring} data-tools-ring aria-hidden="true">
            {data.flow?.icon_svg && (
              <svg
                viewBox={data.flow.icon_viewbox || "0 0 32 32"}
                focusable="false"
                dangerouslySetInnerHTML={{ __html: data.flow.icon_svg }}
              />
            )}
          </Box>
          {data.flow?.title && <Text as="p" className={styles.flowTitle}>{data.flow.title}</Text>}
          {data.flow?.kicker && <Text as="span" className={styles.kicker}>{data.flow.kicker}</Text>}
          <Text as="p" className={styles.readout} data-tools-readout aria-live="polite">
            {data.all_note}
          </Text>
        </Box>
      </Box>
      <Text as="p" className={styles.srOnly} data-tools-status aria-live="polite" role="status" />
      {data.note && <Text as="p" className={styles.note}>{data.note}</Text>}
    </Box>
  );
}
