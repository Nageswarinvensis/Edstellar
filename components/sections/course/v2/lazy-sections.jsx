"use client";

import dynamic from "next/dynamic";

/**
 * The v2 course design's interactive sections, each split into its own JS
 * chunk.
 *
 * Every client component a route can render goes into that route's one JS
 * bundle, and the course route renders either design — so imported directly,
 * all of these shipped to old-layout courses too, and the old layout's to v2
 * courses (`../lazy-sections.jsx`). Through `next/dynamic` each is a separate
 * chunk that a page downloads only when it renders that section. They still
 * render on the server, so the HTML is unchanged.
 */
export const V2Fit = dynamic(() => import("@/components/sections/course/v2/fit"));
export const V2Toolkit = dynamic(() => import("@/components/sections/course/v2/toolkit"));
export const V2Delivery = dynamic(() => import("@/components/sections/course/v2/delivery"));
export const V2Lab = dynamic(() => import("@/components/sections/course/v2/lab"));
export const V2Audience = dynamic(() => import("@/components/sections/course/v2/audience"));
export const V2Outcomes = dynamic(() => import("@/components/sections/course/v2/outcomes"));
export const WhyGlobe = dynamic(() => import("@/components/sections/course/v2/why-globe"));
