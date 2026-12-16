"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * `false` in the server HTML and during hydration, `true` once React runs in
 * the browser. Forms use it to keep their submit button disabled until their
 * own `onSubmit` handler is attached: a submit before that (slow phone, script
 * error, blocked script) would be a native browser submit instead, which never
 * reaches Zoho. Browsers do not submit a form by Enter while its submit button
 * is disabled, so this covers the keyboard too.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
