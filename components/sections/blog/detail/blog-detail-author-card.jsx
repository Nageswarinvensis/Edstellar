import Link from "next/link";
import { ArrowUpRight, User } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import BlogDetailCopyLinkButton from "@/components/sections/blog/detail/blog-detail-copy-link-button";
import { SOCIAL_LINKS, SocialIcon } from "@/components/sections/blog/common/social-icon";
import { SITE } from "@/lib/constants";
import AuthorTags from "@/components/sections/blog/common/author-tags";

import Reveal from "@/components/common/reveal";
export default function BlogDetailAuthorCard({
  name,
  slug,
  avatar,
  shortDescription,
  linkedin,
  twitter,
  facebook,
  medium,
  tags,
}) {
  if (!name) return null;

  const authorUrl = slug ? `${SITE.url}/blog/author/${slug}` : null;

  // Flat on this endpoint (blog detail), unlike the nested `author.meta.*`
  // shape the author-hero page's API sends — read verbatim either way.
  const socials = { linkedin, twitter, facebook, medium };
  const socialLinks = SOCIAL_LINKS.filter(({ key }) => socials[key]).map(
    ({ key, label }) => ({ key, label: `${name} on ${label}`, href: socials[key] }),
  );

  return (
    <Reveal className="rounded-2xl border border-ink/10 bg-white p-4">
      <Box className="flex items-center gap-4 max-sm:gap-3">
        <Box className="flex size-14 flex-none max-sm:size-12 items-center justify-center overflow-hidden rounded-full bg-navy text-lime">
          {avatar ? (
            <img decoding="async" loading="lazy"
              src={avatar}
              alt={name}
              title={name}
              className="size-full object-cover"
            />
          ) : (
            <User size={24} strokeWidth={1.75} aria-hidden="true" />
          )}
        </Box>

        {/* Name and bio link stacked; the icon buttons sit together on the
            right, so nothing wraps onto a line of its own. */}
        <Box className="min-w-0 flex-1">
          <Text as="span" className="block font-mono text-[10px] leading-[1.4] tracking-[0.14em] text-ink-muted uppercase">
            Written by
          </Text>
          <Text as="p" className="mt-0.5 font-display text-base leading-[1.3] font-semibold text-ink">
            {name}
          </Text>

          {slug && (
            <Link
              href={`/blog/author/${slug}`}
              target="_blank"
              rel="noopener"
              title={`Click here to view ${name}'s full bio and articles`}
              className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium whitespace-nowrap text-olive underline-offset-2 transition-colors hover:underline"
            >
              View Full Bio &amp; Articles
              <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
          )}
        </Box>

        {socialLinks.length || authorUrl ? (
          <Box className="flex flex-none items-center gap-2 self-start max-sm:gap-1.5">
            {socialLinks.map(({ key, label, href }) => (
              <Link
                key={key}
                href={href}
                target="_blank"
                rel="nofollow noopener noreferrer"
                title={`Click here to view ${label}`}
                aria-label={label}
                className="inline-flex size-9 flex-none cursor-pointer items-center justify-center rounded-full border border-ink/10 text-ink max-sm:size-8 transition-colors hover:border-ink/20 hover:bg-ink/5"
              >
                <SocialIcon platform={key} className="size-[15px]" />
              </Link>
            ))}

            {authorUrl && <BlogDetailCopyLinkButton url={authorUrl} className="max-sm:size-8" />}
          </Box>
        ) : null}
      </Box>

      {shortDescription && (
        <Text as="p" className="mt-3 text-sm leading-[1.6] text-ink-muted">
          {shortDescription}
        </Text>
      )}

      <AuthorTags tags={tags} name={name} className="mt-4" />
    </Reveal>
  );
}
