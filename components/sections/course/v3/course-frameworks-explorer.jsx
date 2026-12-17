"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Download, Maximize2, Minus, Plus, Pointer, Share2, X } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import { fetchFrameworkHtml } from "@/lib/actions/course-framework";
import { cn } from "@/lib/utils";

const two = (n) => String(n).padStart(2, "0");

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";
const NUM = "inline-grid h-5.5 min-w-7 flex-none place-items-center rounded-full px-1.5 font-mono text-[10.5px] font-semibold";
const TOOL =
  "inline-flex h-9 cursor-pointer items-center gap-1.75 rounded-full border border-ink/22 bg-white px-3.5 font-body text-[12.5px] font-semibold text-ink transition-colors duration-200 hover:not-disabled:border-navy disabled:cursor-not-allowed disabled:opacity-50";
const SIDE =
  "grid size-11.5 flex-none cursor-pointer place-items-center rounded-full border-0 bg-white text-navy shadow-[0_10px_24px_-10px_rgba(10,22,40,0.55)] transition-[background-color,transform] duration-200 hover:scale-105 hover:bg-lime focus-visible:scale-105 focus-visible:bg-lime focus-visible:outline-none max-[760px]:absolute max-[760px]:bottom-3.5 max-[760px]:z-2 max-[760px]:size-10.5";

/**
 * The interactive part of `CourseFrameworks`: the framework cards and the
 * framework viewer (a native `<dialog>`), as in the course design.
 *
 * `thumbs` and `figures` are rendered by the server wrapper and passed in as
 * elements; every panel is in the page — inactive ones carry `hidden` — so
 * crawlers read them all (memory: tabs render every panel). For a CMS
 * infographic (`items[].has_html`) the panel holds only its text; the full
 * design (~25 KB of drawings and CSS) is loaded with the `fetchFrameworkHtml`
 * Server Action when its card is hovered/focused (a head start) or opened,
 * kept for the visit, and then replaces the text.
 *
 * Viewer: prev/next, zoom (50–200%), full screen, share (copies the link),
 * Download (a 2x PNG of the infographic, `downloadImage`), Esc/backdrop to close.
 * `#framework-{slug}` (e.g. `#framework-application-onboarding-loop`, the
 * title slug from `lib/framework-slugs.js`) deep-links a framework; closing
 * returns to `#toolkit`. Items are keyed by that slug — no CMS id is used.
 */
/** The framework logo as the CMS links it, and the site's own copy of the same file. */
const MEDIA_LOGO = /^https?:\/\/media\.edstellar\.com\/edstellar\.svg(\?.*)?$/i;
const LOCAL_LOGO = "/course/edstellar.svg";
/** A transparent 1x1 GIF, for images the export cannot fetch. */
const BLANK_PIXEL = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

export default function CourseFrameworksExplorer({ data, coursePath, thumbs = [], figures = [] }) {
  const { items = [] } = data;
  const [cur, setCur] = useState(0);
  // Full designs by slug: markup, "loading" or "error". A slug absent here
  // has not been requested yet.
  const [designs, setDesigns] = useState({});
  const pending = useRef(new Set());
  const [zoom, setZoom] = useState(1);
  const [max, setMax] = useState(false);
  const [shareLabel, setShareLabel] = useState(null);
  const [downloadLabel, setDownloadLabel] = useState(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const bodyRef = useRef(null);
  const cardRefs = useRef([]);
  const openerRef = useRef(null);

  const base = () => window.location.pathname + window.location.search;

  /** Loads item `i`'s full design once; repeat calls while it loads are no-ops. */
  function load(i) {
    const it = items[i];
    if (!it?.has_html || pending.current.has(it.slug)) return;
    const state = designs[it.slug];
    if (state !== undefined && state !== "error") return; // loaded or loading
    pending.current.add(it.slug);
    setDesigns((d) => ({ ...d, [it.slug]: "loading" }));
    fetchFrameworkHtml(coursePath, it.slug)
      .then((markup) => setDesigns((d) => ({ ...d, [it.slug]: markup || "error" })))
      .catch(() => setDesigns((d) => ({ ...d, [it.slug]: "error" })))
      .finally(() => pending.current.delete(it.slug));
  }

  function show(i) {
    const next = (i + items.length) % items.length;
    setCur(next);
    load(next);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    window.history.replaceState(null, "", `${base()}#framework-${items[next].slug}`);
  }

  function open(i, opener) {
    openerRef.current = opener ?? null;
    show(i);
    const dlg = dialogRef.current;
    if (dlg && !dlg.open) dlg.showModal();
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
  }

  const close = () => dialogRef.current?.close();

  function changeZoom(delta) {
    setZoom((z) => Math.min(2, Math.max(0.5, Math.round((z + delta) * 10) / 10)));
  }

  /** The width every download is laid out at, so all images match (desktop layout). */
  const EXPORT_WIDTH = 1200;

  /**
   * Downloads the open framework's infographic as a PNG. The panel's content
   * is copied into an off-screen box at `EXPORT_WIDTH` (whatever the screen
   * and zoom), drawn at 2x with `html-to-image` — loaded only now, so it
   * costs the page nothing — and saved as `{id}-{title}.png`.
   */
  async function downloadImage() {
    const it = items[cur];
    const panel = bodyRef.current?.querySelector("section:not([hidden])");
    const content = panel?.firstElementChild;
    if (!it || !content || downloadLabel) return;

    setDownloadLabel("Preparing…");
    const frame = document.createElement("div");
    frame.className = "pointer-events-none fixed top-0 left-[-10000px] w-[1200px] bg-white";
    frame.setAttribute("aria-hidden", "true");
    frame.appendChild(content.cloneNode(true));
    // html-to-image re-downloads every image to embed it, and
    // media.edstellar.com sends no CORS header, so its logo would fail the
    // whole export. The copy uses the site's own identical file instead.
    for (const img of frame.querySelectorAll("img")) {
      if (MEDIA_LOGO.test(img.getAttribute("src") ?? "")) img.setAttribute("src", LOCAL_LOGO);
    }
    content.parentElement.parentElement.appendChild(frame); // inside the viewer, so scoped styles apply
    try {
      const [{ toPng }] = await Promise.all([import("html-to-image"), document.fonts?.ready]);
      const url = await toPng(frame, {
        pixelRatio: 2,
        width: EXPORT_WIDTH,
        height: frame.offsetHeight,
        backgroundColor: "#ffffff",
        // Any other image that cannot be fetched is left blank rather than
        // failing the download.
        imagePlaceholder: BLANK_PIXEL,
        // The copy is drawn from the frame's own styles; without this its
        // off-screen position would place the drawing outside the image.
        style: { position: "static", left: "0", top: "0", transform: "none" },
      });
      const a = document.createElement("a");
      a.href = url;
      a.download = `${it.slug}.png`;
      a.click();
      setDownloadLabel(null);
    } catch {
      setDownloadLabel("Download failed");
      setTimeout(() => setDownloadLabel(null), 1800);
    } finally {
      frame.remove();
    }
  }

  function share() {
    const done = (text) => {
      setShareLabel(text);
      setTimeout(() => setShareLabel(null), 1800);
    };
    navigator.clipboard?.writeText(window.location.href).then(
      () => done("Link copied"),
      () => done("Copy failed"),
    );
  }

  // Closing (button, Esc, backdrop): unlock the page, restore the hash and
  // return focus to the card that opened the viewer.
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    function onClose() {
      document.documentElement.style.overflow = "";
      window.history.replaceState(null, "", `${base()}#toolkit`);
      (openerRef.current ?? cardRefs.current[cur])?.focus();
    }
    dlg.addEventListener("close", onClose);
    return () => dlg.removeEventListener("close", onClose);
  }, [cur]);

  // Deep link: `#framework-federation-change-gate` opens that framework on load.
  useEffect(() => {
    const m = window.location.hash.match(/^#framework-(.+)$/);
    if (!m) return;
    const i = items.findIndex((it) => it.slug === decodeURIComponent(m[1]));
    if (i >= 0) open(i);
    // Runs once on mount by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onDialogKey(event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      show(cur + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(cur - 1);
    }
  }

  if (!items.length) return null;
  const item = items[cur];
  // A CMS infographic can be downloaded once its design has loaded; a drawn
  // (`diagram`) one is always there; an item with neither has nothing to save.
  const loadedDesign = designs[item.slug];
  const canDownload = item.has_html
    ? Boolean(loadedDesign && loadedDesign !== "error" && loadedDesign !== "loading")
    : Boolean(figures[cur]);

  return (
    <>
      {/* The framework templates' shared base styles: the CMS `html` carries only
          each diagram's own CSS. Linked once the first design is requested (card
          hover, focus or open), so it is not render-blocking on page load; it
          downloads alongside the design. React hoists it into <head> once.
          Bump ?v= when public/css/frameworks-base.css changes. */}
      {Object.keys(designs).length > 0 && (
        <link rel="stylesheet" href="/css/frameworks-base.css?v=1" precedence="default" />
      )}
      <Box as="ul" className="m-0 grid list-none grid-cols-1 gap-3.5 px-0 pt-1.5 @min-[520px]:grid-cols-2 @min-[820px]:grid-cols-3">
        {items.map((it, i) => {
          const on = i === cur;
          return (
            <li key={it.slug}>
              <button
                ref={(el) => (cardRefs.current[i] = el)}
                type="button"
                aria-haspopup="dialog"
                onPointerEnter={() => load(i)}
                onFocus={() => load(i)}
                onClick={(e) => {
                  open(i, e.currentTarget);
                }}
                className={cn(
                  "group flex h-full w-full cursor-pointer text-left font-[inherit] flex-col overflow-hidden rounded-2xl border-[1.5px] bg-white text-inherit no-underline transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.75 hover:border-navy hover:shadow-[0_16px_30px_-20px_rgba(10,22,40,0.45)] focus-visible:-translate-y-0.75 focus-visible:border-navy focus-visible:outline-none",
                  on ? "border-lime ring-3 ring-lime/35" : "border-ink/12",
                )}
              >
                <span className={cn("flex items-center gap-2.5 px-3.5 py-3", on && "bg-navy")}>
                  <span className={cn(NUM, on ? "bg-lime text-navy" : "bg-paper-warm text-ink")}>{two(i + 1)}</span>
                  <b className={cn("font-display text-sm leading-[1.25] font-semibold tracking-[-0.01em]", on ? "text-white" : "text-ink")}>
                    {it.title}
                  </b>
                </span>
                {thumbs[i]}
                <span className="flex items-center justify-between px-3.5 py-2.5 font-body text-[12.5px] text-ink">
                  <span className="inline-flex items-center gap-1.5">
                    <Pointer size={14} strokeWidth={2} aria-hidden="true" />
                    {data.card_cta}
                  </span>
                  <ArrowRight
                    size={14}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-0.75"
                  />
                </span>
              </button>
            </li>
          );
        })}
      </Box>

      <dialog
        ref={dialogRef}
        aria-labelledby="fw-viewer-name"
        onKeyDown={onDialogKey}
        onClick={(e) => e.target === dialogRef.current && close()}
        className={cn(
          "m-0 h-dvh max-h-none w-screen max-w-none items-center justify-center gap-3.5 overflow-hidden border-0 bg-transparent backdrop:bg-navy/45 backdrop:backdrop-blur-md open:flex",
          max ? "p-0" : "px-[clamp(10px,5vw,76px)] py-[clamp(10px,2.4vw,28px)] max-[760px]:p-0",
        )}
      >
        <button
          type="button"
          aria-label={`Previous ${data.noun?.toLowerCase() ?? "framework"}`}
          onClick={() => show(cur - 1)}
          hidden={items.length < 2}
          className={cn(SIDE, "max-[760px]:left-[calc(50%-50px)]", max && "absolute left-3 z-2")}
        >
          <ArrowRight size={18} strokeWidth={2.2} className="rotate-180" aria-hidden="true" />
        </button>

        <Box
          className={cn(
            "relative flex h-full w-[min(100%,1320px)] flex-col overflow-hidden bg-white shadow-[0_40px_90px_-30px_rgba(10,22,40,0.6)]",
            max ? "w-full rounded-none" : "rounded-[20px] max-[760px]:rounded-none",
          )}
        >
          <header className="flex flex-none flex-wrap items-start justify-between gap-x-5 gap-y-3 border-b border-ink/12 px-5 pt-4 pb-3.5">
            <Box className="min-w-0 flex-[1_1_320px]">
              <p className="m-0 flex items-center gap-2.5">
                <span className={cn(NUM, "bg-lime text-navy")} aria-live="polite">
                  {two(cur + 1)}
                </span>
                <b id="fw-viewer-name" className="font-display text-[clamp(17px,2vw,22px)] font-semibold tracking-[-0.02em] text-ink">
                  {item.title}
                </b>
              </p>
              <small className="mt-1.25 block font-body text-[13.5px] text-ink-muted max-[760px]:hidden">{item.description}</small>
            </Box>
            <Box className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-9 items-center rounded-full border border-ink/22 px-1 max-[760px]:hidden">
                <ZoomButton label="Zoom out" onClick={() => changeZoom(-0.1)}>
                  <Minus size={14} strokeWidth={2.4} aria-hidden="true" />
                </ZoomButton>
                <output className="min-w-11.5 text-center font-body text-[12.5px] font-semibold text-ink">{Math.round(zoom * 100)}%</output>
                <ZoomButton label="Zoom in" onClick={() => changeZoom(0.1)}>
                  <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
                </ZoomButton>
              </span>
              <button
                type="button"
                aria-label="Toggle full screen"
                aria-pressed={max}
                onClick={() => setMax((m) => !m)}
                className={cn(TOOL, FOCUS, "w-9 justify-center px-0 aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-lime max-[760px]:hidden")}
              >
                <Maximize2 size={15} strokeWidth={2.2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={downloadImage}
                disabled={!canDownload || Boolean(downloadLabel)}
                title={canDownload ? "Download this framework as an image" : "Available once the framework has loaded"}
                aria-label={downloadLabel ?? "Download as image"}
                className={cn(TOOL, FOCUS, "max-[760px]:w-9 max-[760px]:justify-center max-[760px]:px-0")}
              >
                <Download size={15} strokeWidth={2.2} aria-hidden="true" />
                <span className="max-[760px]:hidden" aria-live="polite">
                  {downloadLabel ?? "Download"}
                </span>
              </button>
              <button type="button" onClick={share} className={cn(TOOL, FOCUS, "max-[760px]:w-9 max-[760px]:justify-center max-[760px]:px-0")} aria-label={shareLabel ?? "Share"}>
                <Share2 size={15} strokeWidth={2.2} aria-hidden="true" />
                <span className="max-[760px]:hidden" aria-live="polite">
                  {shareLabel ?? "Share"}
                </span>
              </button>
              <button
                ref={closeRef}
                type="button"
                aria-label="Close framework viewer"
                onClick={close}
                className={cn(TOOL, FOCUS, "w-9 justify-center border-transparent px-0 hover:bg-paper-warm")}
              >
                <X size={17} strokeWidth={2.4} aria-hidden="true" />
              </button>
            </Box>
          </header>

          <Box
            ref={bodyRef}
            className="flex-1 overflow-auto overscroll-contain bg-paper p-[clamp(10px,2vw,24px)] max-[760px]:pb-18"
          >
            {figures.map((fig, i) => (
              <section
                key={items[i].slug}
                aria-label={items[i].title}
                hidden={i !== cur}
                className="mx-auto max-w-[1440px] [&_.nx-fwi]:bg-white"
                // Zoom is a live value from the toolbar; no utility can carry it.
                style={zoom === 1 ? undefined : { zoom }}
              >
                {items[i].has_html ? (
                  <FrameworkDesign text={fig} markup={designs[items[i].slug]} onRetry={() => load(i)} />
                ) : (
                  fig
                )}
              </section>
            ))}
          </Box>
        </Box>

        <button
          type="button"
          aria-label={`Next ${data.noun?.toLowerCase() ?? "framework"}`}
          onClick={() => show(cur + 1)}
          hidden={items.length < 2}
          className={cn(SIDE, "max-[760px]:right-[calc(50%-50px)]", max && "absolute right-3 z-2")}
        >
          <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </dialog>
    </>
  );
}

function ZoomButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn("grid size-7 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-ink hover:bg-paper-warm", FOCUS)}
    >
      {children}
    </button>
  );
}

/**
 * A CMS infographic panel. Until its design has loaded, the panel keeps the
 * framework's text (`text`, from the page HTML — what crawlers and screen
 * readers get) visually hidden, with a loading state once the design has
 * been requested (never in the server HTML, so crawlers don't read it) or a
 * retry if the load failed. Once loaded, the full design (CMS-authored
 * markup, styles scoped under its own `.fwx`, the same words) replaces it.
 */
function FrameworkDesign({ text, markup, onRetry }) {
  if (markup && markup !== "error" && markup !== "loading") {
    return <Box className="w-full min-w-0" dangerouslySetInnerHTML={{ __html: markup }} />;
  }
  return (
    <>
      <Box className="sr-only">{text}</Box>
      {markup === "error" ? (
        <Box className="grid min-h-60 place-items-center content-center gap-3 text-center">
          <Text as="p" className="text-[15px] leading-[1.6] text-ink-muted">
            This framework could not be loaded.
          </Text>
          <button type="button" onClick={onRetry} className={cn(TOOL, FOCUS)}>
            Try again
          </button>
        </Box>
      ) : markup === "loading" ? (
        <Box role="status" className="grid min-h-60 place-items-center">
          <Text as="span" className="font-mono text-[11px] leading-normal tracking-[0.12em] text-ink-muted uppercase">
            Loading framework…
          </Text>
        </Box>
      ) : null}
    </>
  );
}
