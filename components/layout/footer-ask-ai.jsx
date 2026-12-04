import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import AskAiRow from "@/components/common/ask-ai-row";
import { FOOTER_ASK_AI } from "@/lib/constants";

/** Exported for the course hero's Ask AI row (`course-ask-ai.jsx`); `className` sets its colour. */
export function Sparkle({ className = "text-lime" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`size-[15px] flex-none ${className}`}>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
    </svg>
  );
}

export function ArrowOut() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="size-[13px] flex-none opacity-60">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

/**
 * "Ask AI about Edstellar": four links that open ChatGPT, Gemini, Claude or
 * Perplexity in a new tab with a ready-made evaluation prompt. The links are
 * plain tool URLs; `AskAiRow` attaches the prompt on click.
 *
 * Design: `Ask AI on Edstellar – Working Demo.html`, homepage footer card.
 */
export default function FooterAskAi() {
  const { heading, text, fine, tools, prompt } = FOOTER_ASK_AI;

  return (
    <Box className="rounded-[14px] border border-paper/12 bg-navy-soft px-6 py-5">
      <Box className="flex flex-wrap items-center gap-2.5">
        <Text as="p" className="m-0 font-serif text-[22px] leading-[1.2] font-semibold text-paper">
          {heading}
        </Text>
        <Text as="span" className="rounded-full bg-lime px-2 py-0.5 text-[10px] leading-[1.4] font-bold tracking-[0.08em] text-navy uppercase">
          New
        </Text>
      </Box>
      <Text as="p" className="m-0 mt-2 text-[14px] leading-[1.6] text-paper/60">
        {text}
      </Text>
      <AskAiRow prompt={prompt} aria-label={heading} className="m-0 mt-4 grid list-none grid-cols-4 gap-2.5 p-0 max-[700px]:grid-cols-2">
        {tools.map((tool) => (
          <li key={tool.name}>
            <a
              href={tool.href}
              data-ai-base={tool.base}
              target="_blank"
              rel="nofollow noopener noreferrer"
              title={`Ask ${tool.name} about Edstellar`}
              className="flex h-11 items-center justify-center gap-2 rounded-full border border-paper/28 px-3.5 text-[14px] font-medium text-paper transition-colors duration-150 hover:border-paper/55 hover:bg-paper/8"
            >
              <Sparkle />
              <span>{tool.name}</span>
              <ArrowOut />
            </a>
          </li>
        ))}
      </AskAiRow>
      <Text as="p" className="m-0 mt-3 text-[12px] leading-[1.5] text-paper/60">
        {fine}
      </Text>
    </Box>
  );
}
