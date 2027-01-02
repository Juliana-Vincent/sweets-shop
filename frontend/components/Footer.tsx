import Image from "next/image";
import { strapiMedia, type Global } from "@/lib/strapi";
import LanguageSwitcher from "./LanguageSwitcher";
import NewsletterForm from "./NewsletterForm";
import SmartLink from "./SmartLink";

export default function Footer({ global }: { global: Global | null }) {
  if (!global) return null;
  const logo = global.logo;
  const logoUrl = strapiMedia(logo?.url);

  return (
    <footer className="mt-24 bg-[#F2DCD3] px-6 pb-10 pt-14 md:px-12 md:pt-18 lg:px-24">
      <div className="mx-auto flex max-w-312 flex-col gap-10 lg:flex-row lg:gap-14 xl:gap-18">
        <Image
          src={logoUrl && logo ? logoUrl : "/sweet-moment-wordmark.png"}
          alt={logo?.alternativeText || "Sweet Moment"}
          width={logoUrl && logo ? logo.width : 808}
          height={logoUrl && logo ? logo.height : 369}
          className="h-auto w-40 shrink-0 self-start xl:w-45"
        />

        {global.footerColumns.length > 0 && (
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:flex sm:gap-14 xl:gap-18">
            {global.footerColumns.map((col) => (
              <div key={col.id} className="flex flex-col gap-3">
                <span className="font-bold">{col.title}</span>
                {col.links.map((link) => (
                  <SmartLink key={link.id} link={link} className="hover:text-rose" />
                ))}
              </div>
            ))}
          </div>
        )}

        {global.newsletterTitle && (
          <div className="flex min-w-0 flex-col gap-3.5 lg:flex-1">
            <span className="font-display text-2xl leading-tight md:text-[28px]">{global.newsletterTitle}</span>
            <NewsletterForm />
            {global.newsletterText && (
              <p className="text-sm leading-normal text-cocoa-soft">{global.newsletterText}</p>
            )}
          </div>
        )}
      </div>

      <div className="mx-auto mt-12 flex max-w-312 flex-col gap-4 border-t border-[#E2C4BA] pt-6 text-sm text-cocoa-soft sm:flex-row sm:items-center sm:justify-between">
        <span>{global.copyright}</span>
        <LanguageSwitcher variant="text" />
      </div>
    </footer>
  );
}
