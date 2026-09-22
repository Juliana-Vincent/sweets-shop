export type SelectedVariant = { groupId: number; optionId: number; groupName: string; label: string };

export type CartProduct = {
  documentId: string;
  name: string;
  slug: string;
  price: number;
  weight: string | null;
  available: boolean;
  leadTimeDays: number | null;
  image: { url: string; alt: string } | null;
};