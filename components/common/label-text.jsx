import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";

/** `Text`'s own `h4` defaults (components/ui/Text.jsx), kept in step with it. */
const H4_LOOK =
  "font-display font-semibold text-ink text-lg leading-snug tracking-[-0.01em] break-words hyphens-none";

/**
 * Text that looks exactly like an `<h4>` but is not a heading: for repeated
 * labels ("What Would You Do?", "Sample lab cases", a product card's name)
 * that were h4s only for their look. Each one was another stop in a screen
 * reader's heading list — about 130 on a course page — and a heading outline
 * should hold only the page's sections (h2) and real sub-sections (h3).
 *
 * `as` is "p" by default ("span" inside a link or a flex row); `className`
 * merges over the h4 look exactly as it did over `<Text as="h4">`.
 */
export default function LabelText({ as = "p", className, ...props }) {
  return <Text as={as} className={cn(H4_LOOK, className)} {...props} />;
}
