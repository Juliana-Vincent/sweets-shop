import { getFormatter, getTranslations } from "next-intl/server";
import { getShopSettings } from "@/lib/strapi";
import { getPickupDates, toPickupRules } from "@/lib/pickup";
import { ClockIcon } from "./icons";

// The earliest day this product can be ready, counted with the same rules as the checkout
export default async function PickupInfo({ leadTimeDays }: { leadTimeDays: number | null }) {
  const [t, format, settings] = await Promise.all([
    getTranslations("Product"),
    getFormatter(),
    getShopSettings(),
  ]);

  const rules = settings ? toPickupRules(settings) : null;
  const days = Math.max(rules?.minLeadTimeDays ?? 0, leadTimeDays ?? 0);
  const nearest = rules ? getPickupDates(rules, leadTimeDays ?? 0)[0] : undefined;
  if (!nearest && !days) return null;

  return (
    <div className="flex items-start gap-4 rounded-3xl bg-milk px-5 py-4.5 md:px-6 md:py-5">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ribbon text-rose">
        <ClockIcon size={22} />
      </span>
      <div className="flex flex-col gap-1">
        {nearest && (
          <span className="text-[17px] font-semibold">
            {t("nearest", {
              date: format.dateTime(new Date(`${nearest}T00:00:00Z`), {
                weekday: "long",
                day: "numeric",
                month: "long",
                timeZone: "UTC",
              }),
            })}
          </span>
        )}
        <span className="text-[15px] leading-normal text-cocoa-soft">
          {days > 0 && `${t("leadTime", { days })} `}
          {t("chooseDay")}
        </span>
      </div>
    </div>
  );
}
