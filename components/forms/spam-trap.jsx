"use client";

import { useEffect, useRef } from "react";

import Box from "@/components/ui/Box";
import { ELAPSED_FIELD, HONEYPOT_FIELD } from "@/lib/leads/spam-trap";

/**
 * The spam trap's two fields (`lib/leads/spam-trap.js`), off-screen, hidden
 * from screen readers and out of the tab order:
 *
 * - the honeypot (`hp_field_x`), which only a bot fills;
 * - the time the form was on screen (`form_elapsed_ms`), written into the
 *   field the moment the form is submitted, before the form's own submit
 *   handler reads its values.
 *
 * `register` (react-hook-form) makes both part of the form's values, which
 * the Server Actions pass on to the lead pipeline. Without it the fields are
 * plain named inputs, for a form that reads its own DOM (`FormData`,
 * `form.elements`).
 */
export function SpamTrapFields({ register }) {
  const elapsedRef = useRef(null);

  useEffect(() => {
    const input = elapsedRef.current;
    const form = input?.form;
    if (!form) return undefined;
    const startedAt = Date.now();
    // Capture phase: runs before React's submit handler (react-hook-form's
    // `handleSubmit`), which then reads the value set here.
    const stamp = () => setInputValue(input, String(Date.now() - startedAt));
    form.addEventListener("submit", stamp, true);
    return () => form.removeEventListener("submit", stamp, true);
  }, []);

  const honeypot = register ? register(HONEYPOT_FIELD) : { name: HONEYPOT_FIELD };
  const elapsed = register ? register(ELAPSED_FIELD) : { name: ELAPSED_FIELD };

  return (
    <Box aria-hidden="true" className="absolute left-[-10000px] size-px overflow-hidden opacity-0">
      <input {...honeypot} type="text" aria-label="Leave this field empty" tabIndex={-1} autoComplete="off" />
      <input
        {...elapsed}
        ref={(node) => {
          elapsedRef.current = node;
          if (typeof elapsed.ref === "function") elapsed.ref(node);
        }}
        type="text"
        tabIndex={-1}
        autoComplete="off"
      />
    </Box>
  );
}

/**
 * Set an input's value the way typing does, so react-hook-form's `onChange`
 * records it (a plain `input.value = …` is invisible to React).
 */
function setInputValue(input, value) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  setter.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
