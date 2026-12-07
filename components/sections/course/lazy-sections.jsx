"use client";

import dynamic from "next/dynamic";

/**
 * The old course design's interactive pieces, each split into its own JS
 * chunk — the counterpart of `v2/lazy-sections.jsx`, which explains why.
 * A page downloads each only when it renders it; the server-rendered HTML is
 * unchanged.
 */
export const PageToc = dynamic(() => import("@/components/sections/course/page-toc"));
export const CurriculumModules = dynamic(() => import("@/components/sections/course/curriculum-modules"));
export const DepartmentTabs = dynamic(() => import("@/components/sections/course/department-tabs"));
export const DeliveryModeTabs = dynamic(() => import("@/components/sections/course/delivery-mode-tabs"));
export const CourseBannerV2Actions = dynamic(() => import("@/components/sections/course/course-banner-v2-actions"));
