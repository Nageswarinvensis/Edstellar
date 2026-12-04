"use client";

import Box from "@/components/ui/Box";

/**
 * A list of "Ask AI" links that attach their prompt on click, so no prompt
 * sits in any URL in the HTML. Each link inside is a plain link to the tool
 * (`href`, e.g. https://chatgpt.com/) carrying `data-ai-base` — the tool's
 * prompt URL (`https://chatgpt.com/?q=`). A click opens `data-ai-base` + the
 * encoded `prompt` in a new tab instead. Without JavaScript, or on a middle
 * click, the plain link opens.
 *
 * The prompt reaches the client once per row (this prop), not once per link.
 * Used by the footer card (`FooterAskAi`) and the course hero (`CourseAskAi`).
 */
export default function AskAiRow({ prompt, className, children, ...props }) {
  function open(event) {
    const link = event.target.closest("a[data-ai-base]");
    if (!link || !prompt) return;
    event.preventDefault();
    window.open(link.dataset.aiBase + encodeURIComponent(prompt), "_blank", "noopener,noreferrer");
  }

  return (
    <Box as="ul" onClick={open} className={className} {...props}>
      {children}
    </Box>
  );
}
