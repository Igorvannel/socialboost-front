/**
 * The order a customer was preparing when they left to top up their balance: restored on the order page,
 * and offered again on the payment return page. Kept in this browser only.
 */
export interface OrderDraft {
  serviceId: string;
  link: string;
  quantity: number;
}

const KEY = "socialboost-order-draft";

export function saveDraft(d: OrderDraft) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...d, savedAt: Date.now() }));
  } catch {
    // private mode / storage full: the customer simply starts again
  }
}

export function readDraft(): OrderDraft | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as OrderDraft & { savedAt?: number };
    // A draft older than a day is not what the customer is doing now.
    if (!d.serviceId || (d.savedAt && Date.now() - d.savedAt > 86_400_000)) {
      localStorage.removeItem(KEY);
      return null;
    }
    return { serviceId: d.serviceId, link: d.link ?? "", quantity: Number(d.quantity) || 0 };
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

export function draftHref(d: OrderDraft) {
  const q = new URLSearchParams({ service: d.serviceId });
  if (d.link) q.set("link", d.link);
  if (d.quantity) q.set("quantity", String(d.quantity));
  return `/services?${q.toString()}`;
}
