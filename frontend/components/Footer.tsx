import type { Global } from "@/lib/strapi";
import SmartLink from "./SmartLink";

export default function Footer({ global }: { global: Global | null }) {
  if (!global) return null;

  return (
    <footer className="mt-24 bg-[#F2DCD3] px-6 pb-10 pt-14 md:px-24">
      <div className="mx-auto grid max-w-312 gap-10 md:grid-cols-4">
        {global.footerColumns.map((col) => (
          <div key={col.id} className="flex flex-col gap-3">
            <span className="font-bold">{col.title}</span>
            {col.links.map((link) => (
              <SmartLink key={link.id} link={link} className="hover:text-rose" />
            ))}
          </div>
        ))}

        {global.newsletterTitle && (
          <div className="flex flex-col gap-2 md:col-span-2">
            <span className="font-display text-3xl">{global.newsletterTitle}</span>
            {global.newsletterText && <p className="text-cocoa-soft">{global.newsletterText}</p>}
          </div>
        )}
      </div>

      {global.copyright && (
        <div className="mx-auto mt-12 max-w-312 border-t border-line pt-6 text-sm text-cocoa-soft">
          {global.copyright}
        </div>
      )}
    </footer>
  );
}