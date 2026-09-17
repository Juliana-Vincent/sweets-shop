export type CartProduct = {
  documentId: string;
  name: string;
  slug: string;
  price: number;
  weight: string | null;
  available: boolean;
  image: { url: string; alt: string } | null;
};