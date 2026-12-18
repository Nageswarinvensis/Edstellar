"use client";

import { useState } from "react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import RichHeading from "@/components/common/rich-heading";
import Reveal from "@/components/common/reveal";
import CtaButton from "@/components/common/cta-button";
export default function Scope({ data }) {
  const [activeTab, setActiveTab] = useState(0);

/** Hover titles for the CMS action labels in each scope tab, keyed by
 * lowercased label; a `title` sent by the CMS wins. */
const SCOPE_ACTION_TITLES = {
  "request this quote": "Click here to request a training quote",
  "adjust programs": "Click here to customize the programs",
};

  if (!data?.tabs?.length) return null;

  return (
    <Section id="scope" className="bg-paper">
      <Box>
        <Box className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16">
          {/* LEFT COLUMN */}
          <Box className="mt-5 max-w-162">
            <Reveal delay={1}>
              <RichHeading
                as="h2"
                heading={data.heading}
                className="max-w-[22ch] tracking-[-0.03em] text-ink"
                emphasisClassName="font-normal italic"
              />

              <Text
                as="p"
                className="mt-6 text-[16px] leading-[1.65] text-ink-muted"
              >
                {data.description}
              </Text>
            </Reveal>

            <Reveal delay={2}>
              <Box className="mt-9">
                <Text
                  as="p"
                  className="mb-3.5 font-mono text-[9px] tracking-[0.15em] text-ink-muted uppercase"
                >
                  {data.tabLabel}
                </Text>

                <Box
                  role="tablist"
                  // Named by the visible label above it ("Team size").
                  aria-label={data.tabLabel || "Scope options"}
                  className="flex flex-wrap gap-2"
                >
                  {data.tabs.map((tab, index) => {
                    const isActive = activeTab === index;
                    const tabKey = tab.id ?? index;

                    return (
                      <button
                        key={tabKey}
                        id={`scope-tab-${tabKey}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-controls={`scope-panel-${tabKey}`}
                        onClick={() => setActiveTab(index)}
                        className={[
                          "h-11 rounded-[10px] border px-4 text-[13px] font-semibold transition-all duration-200",
                          isActive
                            ? "border-ink bg-ink text-white"
                            : "border-[#C7CDD3] bg-white text-ink hover:border-ink",
                        ].join(" ")}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </Box>
              </Box>
            </Reveal>
          </Box>

          {/* RIGHT COLUMN */}
          <Reveal delay={2}>
            <Box className="w-full rounded-2xl border border-[#D9DDE1] bg-white p-5 lg:p-8 shadow-[0_22px_35px_rgba(7,24,44,0.12)]">
              {data.tabs.map((tab, index) => {
                const isActive = activeTab === index;
                const tabKey = tab.id ?? index;

                return (
                  <Box
                    key={tabKey}
                    id={`scope-panel-${tabKey}`}
                    role="tabpanel"
                    aria-labelledby={`scope-tab-${tabKey}`}
                    hidden={!isActive}
                  >
                    <Text
                      as="p"
                      className="font-mono text-[9px] tracking-[0.16em] text-ink-muted uppercase"
                    >
                      {tab.participants}
                    </Text>

                    <Text
                      as="h3"
                      className="mt-5 font-serif text-[24px] font-medium leading-none tracking-[-0.8px] text-ink italic"
                    >
                      {tab.title}
                    </Text>

                    <Text
                      as="p"
                      className="mt-5 text-[15px] leading-[1.65] text-ink-muted"
                    >
                      {tab.description}
                    </Text>

                    <Box as="ul" className="mt-6 flex flex-col gap-4">
                      {tab.items?.map((item, itemIndex) => (
                        <Reveal
                          as="li"
                          key={item}
                          delay={Math.min(itemIndex + 1, 4)}
                          className="relative pl-6 text-[14px] leading-normal text-ink before:absolute before:top-[0.52em] before:left-0 before:size-1.75 before:bg-ink"
                        >
                          {item}
                        </Reveal>
                      ))}
                    </Box>

                    <Box className="mt-7 flex flex-wrap gap-3">
                      {tab.actions?.map((action, actionIndex) => (
                        <CtaButton
                          key={action.label}
                          render={<a href={action.href} title={action.title ?? SCOPE_ACTION_TITLES[action.label?.trim().toLowerCase()]} />}
                          variant={actionIndex === 0 ? "primary" : "ghost"}
                          color="navy"
                          arrow
                          className="text-[12px] font-semibold"
                        >
                          {action.label}
                        </CtaButton>
                      ))}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Reveal>
        </Box>
      </Box>
    </Section>
  );
}
