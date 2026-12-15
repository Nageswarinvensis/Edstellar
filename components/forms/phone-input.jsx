"use client";

/**
 * react-phone-input-2 with its two stylesheets (the library's own, ~25 KB,
 * and our sharp-flag sprite rules, ~16 KB). Loaded only through
 * `CountryPhoneFields`' dynamic `import()`, never imported statically:
 * a static import puts both stylesheets in the render-blocking CSS of every
 * page with a form — which, through the header's brief composer, is every
 * page on the site — although no phone field is styled at first paint.
 */
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import "./phone-flags.css";

export default PhoneInput;
