import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import { ArrowOut, Sparkle } from "@/components/layout/footer-ask-ai";
import AskAiRow from "@/components/common/ask-ai-row";
import { COURSE_ASK_AI, SITE } from "@/lib/constants";

/**
 * "Not sure yet? Ask AI about this course": four links under the course hero
 * buttons that open ChatGPT, Gemini, Claude or Perplexity in a new tab with a
 * ready-made prompt naming this course and its URL. The links are plain tool
 * URLs; `AskAiRow` attaches the prompt on click. Used by both course
 * layouts (`Hero`'s `askAi` slot and `V2Hero`'s).
 *
 * `topic` is the course name without "Corporate Training" ("Generative AI");
 * `slug` is the CMS page slug, `{domain}/{course}`.
 *
 * Design: `Ask AI on Edstellar – Working Demo.html`, course page.
 */
export default function CourseAskAi({ topic, slug, className = "" }) {
  if (!topic || !slug) return null;
  const { heading, label, tools, prompt } = COURSE_ASK_AI;
  const text = prompt(topic, `${SITE.url}/corporate-training/${slug}`);

  // Compact row (option B): short label, then small pills that read as
  // secondary to the hero's main buttons. Wraps under the label when narrow.
  return (
    <Box className={`mt-5 flex flex-wrap items-center gap-x-3 gap-y-2.5 ${className}`.trim()}>
      <Box className="flex items-center gap-2">
        <Text as="span" className="rounded-full bg-lime px-2 py-0.5 text-[10px] leading-[1.4] font-bold tracking-[0.08em] text-navy uppercase">
          New
        </Text>
        <Text as="p" className="m-0 text-[14px] leading-[1.4] font-semibold text-ink">
          {label}
        </Text>
      </Box>
      <AskAiRow prompt={text} aria-label={heading} className="m-0 flex list-none flex-wrap gap-2 p-0">
        {tools.map((tool) => (
          <li key={tool.name}>
            <a
              href={tool.href}
              data-ai-base={tool.base}
              target="_blank"
              rel="nofollow noopener noreferrer"
              title={`Ask ${tool.name} about ${topic} training`}
              className="flex h-8 items-center justify-center gap-1 rounded-full border border-ink/20 bg-white px-2.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:border-ink hover:bg-paper-warm"
            >
              <Sparkle className="text-olive" />
              <span>{tool.name}</span>
              <ArrowOut />
            </a>
          </li>
        ))}
      </AskAiRow>
    </Box>
  );
}
