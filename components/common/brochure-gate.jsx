"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import DownloadForm from "@/components/forms/download-form";

/**
 * Whether a clicked link is one of the page's brochure buttons: it points at
 * `#brochure`, or its label says "brochure" — the CMS gives some of them a
 * stale href (`#contact`, `/brochures/{pillar}`), and they still mean this
 * page's brochure. The talent-assessment pages' "Readiness check" pill shares
 * the brochure's href in the CMS but is a different tool, so it passes through.
 */
function isBrochureLink(link) {
  // A brochure <button> (`lib/brochure-button.js`) says so itself.
  if (link.hasAttribute("data-brochure")) return true;
  const label = `${link.textContent} ${link.getAttribute("aria-label") ?? ""}`;
  if (/readiness/i.test(label)) return false;
  return link.getAttribute("href") === "#brochure" || /\bbrochure\b/i.test(label);
}

/**
 * Brochure openers our own components render are `<button data-brochure>`
 * (`lib/brochure-button.js`); links still work for brochure buttons that
 * arrive inside CMS HTML.
 *
 * Wraps a page's sections — domain, course, catalog and consulting pages. A
 * click on any brochure link inside it (`isBrochureLink`) opens a right-side
 * drawer with the gated-download form. Once Zoho has the lead the visitor
 * lands on the brochure thank-you page, and the brochure link arrives only in
 * Zoho's thank-you email.
 *
 * `brochureKey` (e.g. `domain:ai`, `consulting:coaching-solutions`) is all
 * this client component gets — never the brochure URL — so no brochure link
 * appears in the page source; the Server Action resolves the key
 * (`lib/content/brochures.js`). No key (no brochure): the children render
 * unwrapped.
 *
 * One capture-phase listener on a `display: contents` wrapper catches every
 * brochure button the sections render — heroes, proof bands, CMS sections,
 * the sticky footer — without each component knowing about the gate. The
 * site header and footer sit outside it.
 *
 * Built on Base UI's Dialog for the focus trap, Escape and scroll lock; the
 * look matches the domain page's other right-side drawers (`program.jsx`).
 */
export default function BrochureGate({ brochureKey, title = "Brochure", children }) {
  const [open, setOpen] = useState(false);

  function onClickCapture(event) {
    const link = event.target.closest?.("a[href], button[data-brochure]");
    if (!link || !isBrochureLink(link)) return;
    event.preventDefault();
    setOpen(true);
  }

  if (!brochureKey) return children;

  return (
    <>
      <Box className="contents" onClickCapture={onClickCapture}>
        {children}
      </Box>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-1300 bg-navy/50 backdrop-blur-[2px] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Popup className="fixed inset-y-0 right-0 z-1301 flex w-[min(480px,94vw)] flex-col bg-white shadow-[-24px_0_60px_rgba(5,13,26,0.26)] outline-none transition-transform duration-360 ease-[cubic-bezier(.4,0,.1,1)] data-ending-style:translate-x-full data-starting-style:translate-x-full">
            <Dialog.Close
              aria-label="Close"
              className="absolute top-4.5 right-4.5 z-4 grid size-10 cursor-pointer place-items-center rounded-[10px] border border-ink/12 bg-white text-ink transition-colors duration-200 hover:bg-paper-warm"
            >
              <X size={18} strokeWidth={1.7} aria-hidden="true" />
            </Dialog.Close>

            <Box className="flex-none border-b border-ink/12 px-8 pt-8 pb-5.5 max-sm:px-5">
              <Text
                as="span"
                className="mb-2 block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted"
              >
                Free download
              </Text>
              <Dialog.Title
                render={<Text as="h2" />}
                className="mb-2 pr-10 font-display text-[22px] font-medium leading-[1.2] tracking-[-0.02em] text-ink"
              >
                {title}
              </Dialog.Title>
              <Dialog.Description
                render={<Text as="p" />}
                className="text-[14.5px] leading-[1.55] text-ink-muted"
              >
                Fill in your details and we&rsquo;ll email you the brochure link.
              </Dialog.Description>
            </Box>

            <Box className="flex-1 overflow-y-auto overscroll-contain px-8.5 pt-6 pb-7 max-sm:px-5">
              <DownloadForm
                brochureKey={brochureKey}
                idPrefix="brochure-gate"
                submitLabel="Email me the brochure"
              />
            </Box>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
