/**
 * The visitor's likely country, guessed in the browser, for the phone
 * field's default flag and dial code (instead of always the US). Returns an
 * ISO 3166 code from `codes` (lower case), or `null` when there is no good
 * guess — the caller keeps its own default then.
 *
 * 1. The device's time zone (`Asia/Calcutta` → `in`), matched against each
 *    country's zones from the browser's own data (`Intl.Locale` time zones:
 *    Chrome, Edge, Safari). No request, no IP lookup, nothing shipped.
 *    `codes` is searched in order, so a zone shared by several countries
 *    goes to the first one listed (pass the preferred countries first).
 * 2. Otherwise a region named in the browser language (`en-GB` → `gb`) —
 *    Firefox, which lacks the time-zone data. A bare language (`en`) names
 *    no country and is skipped.
 *
 * Browser only: call it after hydration (an effect), never during render,
 * so the server and the first client render agree.
 */
export function guessVisitorCountry(codes) {
  const known = new Set(codes);
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (zone && typeof Intl.Locale === "function") {
      for (const code of codes) {
        const locale = new Intl.Locale("und", { region: code.toUpperCase() });
        const zones = locale.getTimeZones?.() ?? locale.timeZones;
        if (!zones) break; // no time-zone data in this browser
        if (zones.includes(zone)) return code;
      }
    }
  } catch {
    // fall through to the language
  }
  try {
    for (const tag of navigator.languages ?? [navigator.language]) {
      const region = new Intl.Locale(tag).region?.toLowerCase();
      if (region && known.has(region)) return region;
    }
  } catch {
    // no usable language either
  }
  return null;
}
