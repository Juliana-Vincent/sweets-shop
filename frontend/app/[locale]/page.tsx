import { notFound } from "next/navigation";
import { getHomepage } from "@/lib/strapi";
import Sections from "@/components/sections/Sections";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const homepage = await getHomepage(locale);

  if (!homepage) notFound();

  return <Sections sections={homepage.sections} />;
}