"use client";

import dynamic from "next/dynamic";

/**
 * The training enquiry drawer in its own JS chunk. Imported directly, it
 * landed in the shared blog-post bundle, so every post downloaded the form
 * even though only some render it. Through this wrapper a post downloads it
 * only when the page actually renders the popup.
 */
const BlogDetailEnquiryPopup = dynamic(
  () => import("@/components/sections/blog/detail/blog-detail-enquiry-popup"),
);

export default BlogDetailEnquiryPopup;
