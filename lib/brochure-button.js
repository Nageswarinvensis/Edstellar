/**
 * Brochure openers that our own components render (hero buttons, the course
 * info strip, the sticky footer) are `<button>`s, not links: they open the
 * gated-download drawer (`BrochureGate`) rather than go anywhere, so a screen
 * reader should announce a button, not a link to a `#brochure` that does not
 * exist. A plain module so server and client components can both use it.
 */

/** Whether an action's href is the brochure drawer's (`lib/content/shape/brochure.js`). */
export const isBrochureHref = (href) => href === "#brochure";

/** Props for a brochure opener rendered as a `<button>`; `BrochureGate`
 * recognises it by `data-brochure`. */
export const BROCHURE_BUTTON_PROPS = { type: "button", "aria-haspopup": "dialog", "data-brochure": "" };
