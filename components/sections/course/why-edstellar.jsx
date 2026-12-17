import { ArrowRight, Clock3 } from "lucide-react";
import Image from "next/image";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";

function formatDuration(duration) {
  if (!duration) return null;
  const range = String(duration).match(/^(\d+)\s*-\s*(\d+)$/);
  if (range) return `${range[1]} - ${range[2]} hrs`;
  return /^\d+$/.test(String(duration).trim()) ? `${duration} hrs` : duration;
}

function resolveHref(href) {
  if (!href) return "#";
  if (href.startsWith("/") || href.startsWith("http")) return href;
  return `/corporate-training/${href}`;
}

/** A learning-path card image's alt and title: the course title as shown. */
const programImageAlt = (name) => name || "Edstellar training program";

/** A path for comparing hrefs: no origin, no trailing slash. */
const pathOf = (href) =>
  String(href ?? "")
    .replace(/^https?:\/\/(www\.)?edstellar\.com/i, "")
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "");

function ProgramCard({ program, currentPath }) {
  const href = resolveHref(program.href);
  // The learning path usually includes the course being viewed: no link to
  // itself, but "You are here" and aria-current instead.
  const isCurrent = Boolean(currentPath) && pathOf(href) === pathOf(currentPath);

  return (
    <Box
      className={[
        "relative block min-w-0 overflow-hidden rounded-[16px] border",
        "border-ink/12 bg-white",
        program.is_featured
          ? "border-navy-soft bg-navy-soft text-white shadow-[0_14px_30px_rgba(10,22,40,0.14)]"
          : "",
      ].join(" ")}
    >
      <Box
        className={[
          "relative mx-3 mt-3 h-27.5 overflow-hidden rounded-[9px]",
          program.is_featured ? "bg-navy-soft" : "bg-[#F0EEE6]",
        ].join(" ")}
      >
        {program.image ? (
          <Image
            src={program.image}
            alt={programImageAlt(program.title)}
            title={programImageAlt(program.title)}
            fill
            sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 25vw"
            className="object-cover"
          />
        ) : null}
      </Box>

      <Box className="flex min-h-51.25 flex-col px-3.5 pb-4 pt-3">
        <Text
          as="p"
          className={[
            "mb-2 font-mono text-[8px] uppercase tracking-[0.15em]",
            program.is_featured ? "text-paper/60" : "text-ink-muted",
          ].join(" ")}
        >
          {program.eyebrow}
        </Text>

        <Text
          as="h3"
          aria-current={isCurrent ? "page" : undefined}
          className={[
            "max-w-55 text-[15px] font-medium leading-[1.15] --tw-tracking: -0.025em",
            program.is_featured ? "text-white" : "text-ink",
          ].join(" ")}
        >
          {isCurrent ? (
            // Plain text, not a <span>: the global `h3 span` rule
            // (globals.css) would make it the serif-italic heading accent.
            program.title
          ) : (
            <a
              href={href}
              title={programLinkTitle(program.title)}
              className="underline-offset-[3px] hover:underline"
            >
              {program.title}
            </a>
          )}
        </Text>
        {isCurrent && (
          <Text
            as="span"
            className={[
              "mt-2 inline-flex w-fit items-center rounded-full px-2 py-0.5 font-mono text-[9px] leading-[1.4] font-semibold uppercase tracking-[0.12em]",
              program.is_featured ? "bg-lime text-navy" : "bg-navy text-lime",
            ].join(" ")}
          >
            You are here
          </Text>
        )}

        <Text
          as="p"
          className={[
            "mt-2 text-[11px] --tw-leading: 1.5",
            program.is_featured ? "text-paper/65" : "text-ink-muted",
          ].join(" ")}
        >
          {program.description}
        </Text>

        <Box className="mt-auto pt-5">
          {/* Delivery modes — standard for every program */}
          <Box className="mb-2 flex items-center gap-1.25">
            <span className="size-1 shrink-0 rounded-full bg-olive" />
            <Text
              as="span"
              className={[
                "font-mono text-[8px] font-medium uppercase tracking-[0.1em]",
                program.is_featured ? "text-white/80" : "text-[#07182C]",
              ].join(" ")}
            >
              Instructor-led<span className="mx-1">·</span>On-site
              <span className="mx-1">·</span>Virtual
            </Text>
          </Box>

          <Box
            className={[
              "flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em]",
              program.is_featured ? "text-white/60" : "text-ink-muted",
            ].join(" ")}
          >
            <Clock3 size={11} strokeWidth={1.5} className="shrink-0" />

            <span className="text-[10px]">~ {program.duration}</span>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function ProgramConnector() {
  return (
    <Box
      aria-hidden="true"
      className="hidden items-center justify-center lg:flex"
    >
      <Box className="flex size-5 items-center justify-center rounded-full border border-ink/12 bg-white text-[10px] text-ink-muted">
        →
      </Box>
    </Box>
  );
}

/** "Retrieval Augmented Generation (RAG) Corporate Training" →
 * "Click here to view the Retrieval Augmented Generation (RAG) training program". */
const programLinkTitle = (name) =>
  name
    ? `Click here to view the ${String(name).replace(/\s+(Corporate\s+)?Training$/i, "")} training program`
    : undefined;

function RelatedCourseCard({ course }) {
  // The CMS does not send durations for related courses yet (`null`), so
  // they fall back to the typical range until it does.
  const duration = formatDuration(course.duration ?? "16 - 24");
  // The CMS sends some slugs with a trailing slash ("ai/"), which would
  // cost a 308 redirect on every click.
  const href = `/corporate-training/${String(course.slug).replace(/\/+$/, "")}`;
  const linkTitle = programLinkTitle(course.name);

  // Not one big link: only the title and "View Program" are clickable.
  return (
    <Box
      className="group flex h-full flex-col rounded-[14px] border border-ink/12 bg-white p-6 no-underline transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-ink/22 hover:shadow-[0_20px_42px_-26px_rgba(10,22,40,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 max-[600px]:p-5"
    >
      <Text
        as="h3"
        className="text-[16px] font-medium leading-[1.35] tracking-[-0.015em] text-ink"
      >
        <a href={href} title={linkTitle} className="transition-colors duration-200 hover:text-olive">
          {course.name}
        </a>
      </Text>

      <Box className="mt-auto pt-4">
        {/* Meta: quiet mono facts, dot-separated */}
        <Box className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] uppercase leading-[1.4] tracking-[0.14em] text-ink-muted">
          {duration ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 size={11} strokeWidth={1.5} className="shrink-0" />
                ~ {duration}
              </span>
              <span aria-hidden="true" className="size-1 rounded-full bg-ink/30" />
            </>
          ) : null}
          <span>Instructor-led</span>
        </Box>

        {/* Action: body type, ink, set off by a rule — reads as a link,
            not as more meta */}
        <Box className="mt-4 border-t border-ink/12 pt-3.5">
          <a
            href={href}
            title={linkTitle}
            className="inline-flex items-center gap-1.5 font-body text-[14px] font-semibold leading-[1.4] text-ink no-underline transition-colors duration-200 group-hover:text-olive"
          >
            View Program
            <ArrowRight
              size={15}
              strokeWidth={2.25}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </a>
        </Box>
      </Box>
    </Box>
  );
}

export default function WhyEds({ data, relatedCourses, currentPath }) {
  if (!data) return null;

  const programs = data.dynamic_data ?? data.programs;
  const description = data.subhead ?? data.description;
  const relatedCourseItems = relatedCourses?.dynamic_data;

  if (!programs?.length) return null;

  return (
    <Section
      id="adjacent-programs"
      className="relative border-b border-ink/12 bg-paper-warm"
    >
      <Box>
        <Reveal>
          <RichHeading heading={data.heading} className="mb-4 max-w-[20ch]" />
        </Reveal>

        {description && (
          <Reveal delay={1}>
            <Text
              as="p"
              className="mb-10 max-w-[72ch] text-[15px] leading-[1.65]]"
            >
              {description}
            </Text>
          </Reveal>
        )}

        <Box className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[1fr_48px_1fr_48px_1fr_48px_1fr] lg:items-stretch lg:gap-0">
          {programs.map((program, index) => (
            <Box key={program.id} className="contents">
              <Reveal delay={2}>
                <ProgramCard program={program} currentPath={currentPath} />
              </Reveal>

              {index < programs.length - 1 && <ProgramConnector />}
            </Box>
          ))}
        </Box>

        {relatedCourseItems?.length > 0 && (
          <Box className="mt-12 sm:mt-14 lg:mt-16">
            <RichHeading
              as="h3"
              heading={relatedCourses.heading}
              className="mb-7 text-[22px] font-medium leading-[1.2] tracking-[-0.02em] max-[600px]:mb-5 max-[600px]:text-[20px] max-[600px]:leading-[1.2]"
            />

            <Box className="grid grid-cols-1 gap-4.5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedCourseItems.map((course) => (
                <Reveal key={course.slug} delay={3} className="h-full">
                  <RelatedCourseCard course={course} />
                </Reveal>
              ))}
            </Box>
          </Box>
        )}
      </Box>
    </Section>
  );
}
