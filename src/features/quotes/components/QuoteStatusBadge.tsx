import { Badge } from "@/components/ui/Badge";
import { QUOTE_STATUS_LABELS, QUOTE_STATUS_VARIANTS } from "@/features/quotes/quotes.constants";
import { getQuoteDisplayStatus } from "@/features/quotes/quotes.rules";

import type { Quote } from "@/features/quotes/quotes.types";

export function QuoteStatusBadge({ quote }: { quote: Pick<Quote, "status" | "validUntil"> }) {
  const status = getQuoteDisplayStatus(quote);
  return <Badge variant={QUOTE_STATUS_VARIANTS[status]}>{QUOTE_STATUS_LABELS[status]}</Badge>;
}
