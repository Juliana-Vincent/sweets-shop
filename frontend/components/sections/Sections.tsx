import type { Section } from "@/lib/strapi";
import Hero from "./Hero";
import CategoryGrid from "./CategoryGrid";
import ProductRow from "./ProductRow";
import GiftBanner from "./GiftBanner";
import Steps from "./Steps";

export default function Sections({ sections }: { sections: Section[] }) {
  return (
    <>
      {sections.map((section) => {
        const key = `${section.__component}-${section.id}`;

        switch (section.__component) {
          case "sections.hero":
            return <Hero key={key} data={section} />;
          case "sections.category-grid":
            return <CategoryGrid key={key} data={section} />;
          case "sections.product-row":
            return <ProductRow key={key} data={section} />;
          case "sections.gift-banner":
            return <GiftBanner key={key} data={section} />;
          case "sections.steps":
            return <Steps key={key} data={section} />;
          default:
            return null;
        }
      })}
    </>
  );
}