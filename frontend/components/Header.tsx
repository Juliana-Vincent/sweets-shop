import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { strapiMedia, type Global } from "@/lib/strapi";
import StickyHeader from "./StickyHeader";
import SmartLink from "./SmartLink";
import LanguageSwitcher from "./LanguageSwitcher";
import CartButton from "./CartButton";

export default async function Header({ global }: { global: Global | null }) {
  const t = await getTranslations("Header");
  const logoUrl = strapiMedia(global?.logo?.url);

  return (
    <>
      {global?.announcement && (
        <div className="bg-cocoa px-4 py-2.5 text-center text-sm font-medium text-milk">
          {global.announcement}
        </div>
      )}

      <StickyHeader>
        <div className="mx-auto flex h-17 max-w-360 items-center justify-between gap-6 px-4 md:h-23 md:px-16">
          <Link href="/" aria-label={t("home")}>
            {logoUrl && global?.logo ? (
              <Image
                src={logoUrl}
                alt={global.logo.alternativeText ?? "Sweet Moment"}
                width={global.logo.width}
                height={global.logo.height}
                className="h-10 w-auto md:h-14"
                priority
              />
            ) : (
              <span className="font-display text-2xl">Sweet Moment</span>
            )}
          </Link>

          <nav aria-label={t("mainMenu")} className="hidden gap-9 font-medium lg:flex">
            {global?.navLinks.map((link) => (
              <SmartLink key={link.id} link={link} className="hover:text-rose" />
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <CartButton />
          </div>
        </div>
      </StickyHeader>
    </>
  );
}