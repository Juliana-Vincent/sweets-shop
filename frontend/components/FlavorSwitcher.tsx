import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { strapiMedia, type ProductLine } from "@/lib/strapi";

type Props = {
  line: ProductLine | null;
  currentId: string;
};

export default async function FlavorSwitcher({ line, currentId }: Props) {
  // Nothing to switch between
  if (!line || line.products.length < 2) return null;

  const t = await getTranslations("Product");
  const heading = line.label || t("otherFlavors");

  return (
    <nav aria-label={heading} className="flex flex-col gap-3">
      <span className="text-sm text-cocoa-soft">{heading}</span>

      <ul className="flex flex-wrap gap-3">
        {line.products.map((p) => {
          const isCurrent = p.documentId === currentId;
          const img = strapiMedia(p.images?.[0]?.url);

          return (
            <li key={p.documentId}>
              <Link
                href={`/products/${p.slug}`}
                aria-current={isCurrent ? "page" : undefined}
                title={p.name}
                className={`relative block size-14 overflow-hidden rounded-full bg-ribbon transition-shadow ${
                  isCurrent
                    ? "ring-2 ring-rose ring-offset-4 ring-offset-blush"
                    : "ring-1 ring-line hover:ring-2 hover:ring-rose/60"
                } ${p.available ? "" : "opacity-50"}`}
              >
                {img && <Image src={img} alt="" fill sizes="56px" className="object-cover" />}
                <span className="sr-only">{p.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}