"use client";

import { useEffect, useId, useRef, useState } from "react";
import dynamic from "next/dynamic";

import Box from "@/components/ui/Box";
import { CtaButton } from "@/components/common/cta-button";
import {
  pathFor,
  QuoteCard,
  QuoteTabs,
  StepDots,
  TeamSizeChoices,
} from "@/components/forms/group-quote-parts";

/**
 * Loads the group-quote wizard's code only when the visitor nears it.
 *
 * The wizard (`group-quote-wizard.jsx`, with react-hook-form, the course
 * search, the phone/country picker and the file upload) sits near the bottom
 * of every course page, yet was downloaded and hydrated with the page — the
 * course page's own JS chunk was 185 KB against the blog page's 41 KB. Until
 * the card is within `NEAR` of the screen this renders a placeholder built
 * from the same markup as the wizard's first step (`group-quote-parts.jsx`),
 * so nothing moves when the real one replaces it. A click on the placeholder
 * (or Enter/Space, which click too) loads it at once, for a visitor who got
 * there faster than the observer (a `#group-quote` link, say) — and a tab or
 * team size picked on the placeholder is handed to the wizard, so it opens on
 * it. Each control loads it from its own click/change handler: swapped on
 * `pointerdown`, or in a click-capture on the wrapper, the placeholder would
 * be gone before the tab's click (or, for an option's `<label>`, the radio's
 * change, which comes in a second event) reached it.
 */
const loadWizard = () => import("@/components/forms/group-quote-wizard");

const GroupQuoteWizard = dynamic(loadWizard, {
  ssr: false,
  loading: () => <WizardPlaceholder />,
});

/** How far below the screen the card is when its code starts loading. */
const NEAR = "800px 0px";

export default function GroupQuoteLazy({ courseName, thankYou }) {
  const ref = useRef(null);
  const [load, setLoad] = useState(false);
  // What the visitor picked on the placeholder, if anything, for the wizard
  // to start from.
  const [initial, setInitial] = useState({});

  useEffect(() => {
    if (load) return undefined;
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) {
      setLoad(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setLoad(true);
      },
      { rootMargin: NEAR },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [load]);

  if (load) {
    return (
      <GroupQuoteWizard
        courseName={courseName}
        thankYou={thankYou}
        initialMode={initial.mode}
        initialTeamSize={initial.teamSize}
      />
    );
  }

  const pick = (choice) => {
    setInitial((prev) => ({ ...prev, ...choice }));
    setLoad(true);
  };

  return (
    // `pointerdown` only starts the download early; nothing swaps until a
    // control's own handler runs.
    <Box ref={ref} onPointerDown={loadWizard}>
      <WizardPlaceholder
        onTab={(mode) => pick({ mode })}
        onTeamSize={(teamSize) => pick({ teamSize })}
        onNext={() => setLoad(true)}
      />
    </Box>
  );
}

/** The wizard's first step as it first renders: one-time tab, step 1 of 3,
 * nothing chosen. `onTab` / `onTeamSize` record a pick made before the
 * wizard has loaded; `onNext` just loads it. */
function WizardPlaceholder({ onTab, onTeamSize, onNext }) {
  const id = useId();
  const tabId = (tab) => `${id}-tab-${tab}`;
  return (
    <QuoteCard>
      <QuoteTabs mode="one-time" tabId={tabId} panelId={`${id}-panel`} onTab={onTab} />
      <Box
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={tabId("one-time")}
        className="px-4 py-7.5 sm:p-8 lg:p-10"
      >
        <StepDots path={pathFor("one-time")} stepIndex={0} />
        <TeamSizeChoices onSelect={onTeamSize} />
        <Box className="mt-7 flex flex-col-reverse items-stretch justify-end gap-3 border-t border-ink/10 pt-5.5 sm:flex-row sm:items-center">
          <CtaButton type="button" arrow onClick={onNext} title="Continue to step 2 of your training RFP">
            Next
          </CtaButton>
        </Box>
      </Box>
    </QuoteCard>
  );
}
