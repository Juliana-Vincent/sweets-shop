"use client";
import { usePathname } from "@/i18n/navigation";
import { findActiveLink } from "@/lib/links";
import type { StrapiLink } from "@/lib/strapi";
import SmartLink from "./SmartLink";

// Header links on desktop; the one for the current page keeps the highlight colour
export default function NavLinks({ links }: { links: StrapiLink[] }) {
  const active = findActiveLink(links, usePathname());

  return links.map((link) => (
    <SmartLink key={link.id} link={link} active={link === active} className="hover:text-rose aria-[current]:text-rose" />
  ));
}
