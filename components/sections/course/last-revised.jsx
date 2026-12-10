import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";

/**
 * "Last Revised Date : 10 December 2026, 3:52 AM EST", under the course
 * hero's breadcrumb.
 *
 * `date` is the CMS's `page.updated_at` ("2026-12-10T14:22:35+05:30"). Date
 * and time are both shown in US Eastern time (America/New_York), so the
 * server's own timezone never changes them; the zone name follows daylight
 * saving (EST in winter, EDT in summer). No date, or one that does not
 * parse, renders nothing.
 */
const ZONE = "America/New_York";
const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: ZONE });
const TIME = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: ZONE,
  timeZoneName: "short",
});

export default function LastRevised({ date, className }) {
  const parsed = date ? new Date(date) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) return null;

  return (
    <Text
      as="p"
      className={cn("mt-2 font-mono text-[9.5px] leading-normal tracking-widest text-ink-muted uppercase", className)}
    >
      Last Revised Date : <time dateTime={date}>{DATE.format(parsed)}, {TIME.format(parsed)}</time>
    </Text>
  );
}
