import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";

/**
 * "Last Revised Date : 9 December 2026", under the course hero's breadcrumb.
 *
 * `date` is the CMS's `page.updated_at` ("2026-12-09T17:21:03+05:30"). It is
 * formatted in India time so a build server running in UTC never shows the
 * day before. No date, or one that does not parse, renders nothing.
 */
const FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export default function LastRevised({ date, className }) {
  const parsed = date ? new Date(date) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) return null;

  return (
    <Text
      as="p"
      className={cn("mt-2 font-mono text-[9.5px] leading-normal tracking-widest text-ink-muted uppercase", className)}
    >
      Last Revised Date : <time dateTime={date}>{FORMAT.format(parsed)}</time>
    </Text>
  );
}
