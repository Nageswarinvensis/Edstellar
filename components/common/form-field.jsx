import { cloneElement, isValidElement, useId } from "react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";

/**
 * Visible mono-uppercase label (`<label for>` the control) + input/select/
 * textarea + an error that overlays the row gap below the field (no layout
 * shift), with `aria-required` and `aria-describedby` set on the control —
 * the field pattern used by the full-size lead-capture forms (`LeadForm`,
 * the group-quote wizard's contact step).
 */
export const formInputClasses =
  "w-full min-w-0 rounded-xl border border-ink/15 bg-paper px-3.5 py-3 text-[13.5px] text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-navy focus:bg-white";

/** `id` for a field's error message, so a control labelled by `htmlFor` can
 * point `aria-describedby` at it (the phone input does). */
export const fieldErrorId = (controlId) => `${controlId}-error`;

export function FormField({ label, required, error, htmlFor, className, children }) {
  // React's ids look like `«R1a»`; keep only [A-Za-z0-9_-] so a checker that
  // matches `label[for]` with a plain selector still pairs label and control.
  const autoId = `field-${useId().replace(/[^\w-]/g, "")}`;

  // One control as the child: it gets an `id` (its own if it has one), and
  // the visible label points at it with `for`, so the label is the field's
  // accessible name (no `aria-label` copy of it). It is also told it is
  // required (the red * is only visual) and which message describes its
  // error. With `htmlFor`, the caller's control (the phone widget) already
  // has that id and sets these itself — see `fieldErrorId`.
  const single = !htmlFor && isValidElement(children);
  const controlId = htmlFor || (single && children.props.id) || autoId;
  const errorId = fieldErrorId(controlId);
  const control = single
    ? cloneElement(children, {
        id: controlId,
        "aria-required": required ? "true" : children.props["aria-required"],
        "aria-describedby":
          [...new Set([children.props["aria-describedby"], error ? errorId : null].filter(Boolean))].join(" ") || undefined,
      })
    : children;

  return (
    <Box className={cn("relative flex flex-col gap-1.75", className)}>
      <Text
        as="label"
        htmlFor={single || htmlFor ? controlId : undefined}
        className="font-mono text-[10px] tracking-[0.15em] text-ink-muted uppercase"
      >
        {label}{" "}
        {required ? (
          <Text as="span" aria-hidden="true" className="text-[10px] leading-none text-red-600">
            *
          </Text>
        ) : null}
      </Text>
      {control}
      {/* Absolutely placed under the field's right edge, in the gap before
          the next row — so an error appearing never shifts the layout. */}
      {error ? (
        <Text
          as="span"
          id={errorId}
          role="alert"
          className="absolute top-full right-0 mt-0.5 max-w-full truncate text-right text-[11px] leading-[1.35] text-red-600"
        >
          {error}
        </Text>
      ) : null}
    </Box>
  );
}
