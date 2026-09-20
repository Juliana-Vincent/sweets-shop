import { getLocale, getTranslations } from "next-intl/server";
import { logoutAction } from "@/lib/auth-actions";

export default async function LogoutButton() {
  const t = await getTranslations("Auth");
  const locale = await getLocale();

  return (
    <form action={logoutAction}>
      <input type="hidden" name="locale" value={locale} />
      <button
        type="submit"
        className="flex h-11 items-center rounded-full border-[1.5px] border-cocoa px-5 font-semibold hover:bg-ribbon"
      >
        {t("signOut")}
      </button>
    </form>
  );
}