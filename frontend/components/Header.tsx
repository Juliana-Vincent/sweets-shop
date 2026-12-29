import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { strapiMedia, type Global } from "@/lib/strapi";
import StickyHeader from "./StickyHeader";
import SmartLink from "./SmartLink";
import LanguageSwitcher from "./LanguageSwitcher";
import CartButton from "./CartButton";
import { getUser } from "@/lib/auth";
import MobileMenu from "./MobileMenu";

export default async function Header({ global }: { global: Global | null }) {
  const t = await getTranslations("Header");
  const logoUrl = strapiMedia(global?.logo?.url);
  const user = await getUser();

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
            {/* Logo from Strapi (Global → logo) if set, otherwise the wordmark bundled with the site */}
            <Image
              src={logoUrl && global?.logo ? logoUrl : "/sweet-moment-wordmark.png"}
              alt={global?.logo?.alternativeText || "Sweet Moment"}
              width={logoUrl && global?.logo ? global.logo.width : 808}
              height={logoUrl && global?.logo ? global.logo.height : 369}
              className="h-11 w-auto md:h-14"
              priority
            />
          </Link>

          <nav aria-label={t("mainMenu")} className="hidden gap-9 font-medium lg:flex">
            {global?.navLinks.map((link) => (
              <SmartLink key={link.id} link={link} className="hover:text-rose" />
            ))}
          </nav>
          

          <div className="flex items-center gap-3">
            {/* Desktop only — on smaller screens these live in the menu */}
            <div className="hidden items-center gap-3 lg:flex">
              <LanguageSwitcher />
              <Link
                href={user ? "/account" : "/login"}
                aria-label={user ? t("account") : t("signIn")}
                className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-line hover:bg-ribbon"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
                </svg>
              </Link>
            </div>

            <CartButton />
            <MobileMenu links={global?.navLinks ?? []} isLoggedIn={Boolean(user)} />
          </div>
        </div>
      </StickyHeader>
    </>
  );
}