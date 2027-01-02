// Keeps what the customer typed in the checkout form, so it survives switching the
// language (that loads the page again) or coming back after a cancelled card payment.
// sessionStorage: only this browser tab, gone when the tab is closed — fine for
// personal details. The two checkboxes (terms, marketing) are deliberately NOT kept:
// consent should be given again, not pre-ticked.

const KEY = "sweet-moment-checkout";

const TEXT_FIELDS = ["name", "email", "phone", "street", "city", "zip", "pickupDate", "pickupSlot", "note"] as const;
type TextField = (typeof TEXT_FIELDS)[number];

export type CheckoutDraft = Partial<Record<TextField, string>> & {
  paymentMethod?: "card" | "on_pickup";
  deliveryMethod?: "pickup" | "delivery";
};

export function readCheckoutDraft(): CheckoutDraft {
  if (typeof window === "undefined") return {}; // on the server there's nothing to read
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    if (typeof raw !== "object" || raw === null) return {};
    const data = raw as Record<string, unknown>;

    // Take only values we expect, in case the stored data is old or was edited by hand
    const draft: CheckoutDraft = {};
    for (const field of TEXT_FIELDS) {
      if (typeof data[field] === "string") draft[field] = (data[field] as string).slice(0, 1000);
    }
    if (data.paymentMethod === "card" || data.paymentMethod === "on_pickup") {
      draft.paymentMethod = data.paymentMethod;
    }
    if (data.deliveryMethod === "pickup" || data.deliveryMethod === "delivery") {
      draft.deliveryMethod = data.deliveryMethod;
    }
    return draft;
  } catch {
    return {}; // storage blocked (e.g. some private modes) or broken JSON
  }
}

export function saveCheckoutDraft(form: HTMLFormElement) {
  const fd = new FormData(form);
  const draft: CheckoutDraft = {};
  for (const field of TEXT_FIELDS) draft[field] = String(fd.get(field) ?? "");
  const method = fd.get("paymentMethod");
  if (method === "card" || method === "on_pickup") draft.paymentMethod = method;
  const delivery = fd.get("deliveryMethod");
  if (delivery === "pickup" || delivery === "delivery") draft.deliveryMethod = delivery;

  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // storage full or blocked: the form still works, it just won't be remembered
  }
}

export function clearCheckoutDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
}
