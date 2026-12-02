"use client";

import { ChevronRight } from "lucide-react";
import { PlatformIcon } from "@/components/platform-icon";
import { StatusBadge } from "@/components/status-badge";
import { OrderProgress } from "@/components/orders/order-detail-dialog";
import { isOpenStatus } from "@/lib/catalog";
import type { OrderHistoryItem } from "@/lib/types";
import { formatFCFA, formatNumber, formatRelative } from "@/lib/utils";

/** One tappable line per order (phones first): what, when, how much, where it stands. */
export function OrderList({ orders, onOpen }: { orders: OrderHistoryItem[]; onOpen: (o: OrderHistoryItem) => void }) {
  return (
    <ul className="divide-y divide-brand-gray-light/60">
      {orders.map((o) => (
        <li key={o.id}>
          <button
            type="button"
            onClick={() => onOpen(o)}
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-brand-offwhite/60 focus-visible:bg-brand-offwhite/60 focus-visible:outline-none sm:gap-4 sm:px-5"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-offwhite">
              <PlatformIcon platform={o.platform} className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-brand-navy">{o.service}</span>
              <span className="mt-0.5 block truncate text-xs text-brand-gray">
                {formatNumber(o.quantity)} · {formatRelative(o.createdAt)}
              </span>
              {isOpenStatus(o.status) && o.remains != null && <OrderProgress order={o} className="mt-2 hidden max-w-xs sm:block" />}
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1.5">
              <span className="text-sm font-semibold tabular-nums text-brand-navy">{formatFCFA(o.cost)}</span>
              <StatusBadge status={o.status} />
            </span>
            <ChevronRight className="hidden h-4 w-4 shrink-0 text-brand-gray/60 sm:block" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}
