import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";

/**
 * "Last revised: December 10, 2026, 3:52 PM EST", under the course
 * hero's breadcrumb.
 *
 * `date` is the CMS's `page.updated_at` ("2026-12-10T14:22:35+05:30"). Date
 * and time are both shown in US Eastern time (America/New_York), so the
 * server's own timezone never changes them; the zone name follows daylight
 * saving (EST in winter, EDT in summer). No date, or one that does not
 * parse, renders nothing.
 *
 * The shown time is kept inside US office hours, 10 AM–6 PM Eastern, by
 * decision (2026-12-18): the CMS is edited from India, so real save times
 * mostly land at night in Eastern time. Same date and minutes; an earlier
 * hour shows as 10 AM, a later one as 5 PM. `dateTime` keeps the real value.
 *
 * `estTime` (CMS `page.meta.est_updated_time`) wins when set: the content team
 * types an Eastern wall-clock time, but the CMS stores it with its own India
 * offset ("2026-12-11T11:07:00+05:30" means 11:07 AM Eastern), so only the
 * date and time digits are read and the offset is ignored.
 */
const ZONE = "America/New_York";
const FIRST_HOUR = 10;
const LAST_HOUR = 17;

const PARTS = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: ZONE,
  timeZoneName: "short",
});

function officeHoursLabel(parsed) {
  const part = Object.fromEntries(PARTS.formatToParts(parsed).map(({ type, value }) => [type, value]));
  const hour = Math.min(Math.max(Number(part.hour), FIRST_HOUR), LAST_HOUR);
  const clock = `${hour > 12 ? hour - 12 : hour}:${part.minute} ${hour >= 12 ? "PM" : "AM"}`;
  return `${part.month} ${part.day}, ${part.year}, ${clock} ${part.timeZoneName}`;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ZONE_NAME = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, timeZoneName: "short" });

/** "2026-12-11T11:07:00+05:30" → label "December 11, 2026, 11:07 AM EST" and
 * the matching real instant for `dateTime`, or null when it does not parse. */
function easternWallClock(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(String(value).trim());
  if (!m) return null;
  const [, y, mo, d, h, mi] = m.map(Number);
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null;
  // EST or EDT for that day, read at noon UTC so the date cannot slip.
  const zone = ZONE_NAME.formatToParts(new Date(Date.UTC(y, mo - 1, d, 12))).find((p) => p.type === "timeZoneName")?.value || "EST";
  const offset = zone === "EDT" ? "-04:00" : "-05:00";
  const pad = (n) => String(n).padStart(2, "0");
  const clock = `${h % 12 || 12}:${pad(mi)} ${h >= 12 ? "PM" : "AM"}`;
  return {
    label: `${MONTHS[mo - 1]} ${d}, ${y}, ${clock} ${zone}`,
    iso: `${y}-${pad(mo)}-${pad(d)}T${pad(h)}:${pad(mi)}:00${offset}`,
  };
}

export default function LastRevised({ date, estTime, className }) {
  const typed = estTime ? easternWallClock(estTime) : null;
  const parsed = date ? new Date(date) : null;
  const saved = parsed && !Number.isNaN(parsed.getTime()) ? { label: officeHoursLabel(parsed), iso: date } : null;
  const shown = typed || saved;
  if (!shown) return null;

  return (
    <Text
      as="p"
      className={cn("mt-2 font-mono text-[9.5px] leading-normal tracking-widest text-ink-muted uppercase", className)}
    >
      Last revised: <time dateTime={shown.iso}>{shown.label}</time>
    </Text>
  );
}
