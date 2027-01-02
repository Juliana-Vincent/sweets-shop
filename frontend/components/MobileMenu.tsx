"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { findActiveLink } from "@/lib/links";
import type { StrapiLink } from "@/lib/strapi";
import SmartLink from "./SmartLink";
import LanguageSwitcher from "./LanguageSwitcher";
import styles from "./MobileMenu.module.css";

type Props = { links: StrapiLink[]; isLoggedIn: boolean };

// Position in the stagger: item 0 appears first, item 1 a bit later, …
const order = (i: number) => ({ "--i": i }) as CSSProperties;

export default function MobileMenu({ links, isLoggedIn }: Props) {
  const t = useTranslations("Header");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const locale = useLocale();
  const active = findActiveLink(links, pathname);

  const open = () => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  };

  const close = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open || "closing" in dialog.dataset) return;

    const finish = () => {
      delete dialog.dataset.closing;
      dialog.close();
    };

    // Play the closing transitions first (see [data-closing] in the CSS), then really close
    dialog.dataset.closing = "";
    void dialog.offsetWidth; // apply the new styles right now, so the transitions start (needed in Safari)
    const running = dialog.getAnimations({ subtree: true });

    if (running.length > 0) {
      Promise.allSettled(running.map((a) => a.finished)).then(finish);
    } else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
    } else {
      setTimeout(finish, 400); // safety net if the browser doesn't report them; same as --duration
    }
  };

  // Close after navigating (incl. browser back) or switching language
  useEffect(() => {
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only re-run when the page or language changes
  }, [pathname, locale]);

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={t("openMenu")}
        aria-haspopup="dialog"
        className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-line hover:bg-ribbon lg:hidden"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={t("mainMenu")}
        // Esc normally closes the dialog instantly; animate it instead
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        // A click on the veil lands on the <dialog> itself, not on the panel
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className={`${styles.menu} fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-transparent p-0 lg:hidden`}
      >
        <div
          className={`ml-auto flex h-full w-full max-w-sm flex-col gap-8 overflow-y-auto bg-blush px-6 pb-8 pt-4 text-cocoa shadow-[-20px_0_60px_rgba(74,42,34,0.15)]`}
        >
          <div className="flex justify-end">
            <button
              type="button"
              onClick={close}
              aria-label={t("closeMenu")}
              className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-line hover:bg-ribbon"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          {/* Closes on any link click, even one to the page you're already on */}
          <div
            className="flex flex-col gap-8"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) close();
            }}
          >
            <nav aria-label={t("mainMenu")} className="flex flex-col">
              {links.map((link, i) => (
                <div key={link.id} className={styles.item} style={order(i)}>
                  <SmartLink
                    link={link}
                    active={link === active}
                    className="block border-b border-line py-4 font-display text-3xl hover:text-rose aria-[current]:text-rose"
                  />
                </div>
              ))}
            </nav>

            <div className={styles.item} style={order(links.length)}>
              <Link
                href={isLoggedIn ? "/account" : "/login"}
                className="flex items-center gap-3 font-semibold hover:text-rose"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
                </svg>
                {isLoggedIn ? t("account") : t("signIn")}
              </Link>
            </div>
          </div>

          <div className={`${styles.item} mt-auto`} style={order(links.length + 1)}>
            <LanguageSwitcher />
          </div>
        </div>
      </dialog>
    </>
  );
}
