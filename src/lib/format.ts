const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const istDateFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const istMonthYearFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  month: "short",
  year: "numeric",
});

const istDateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/** Format integer paise into rounded INR display string, e.g. 129900 -> "₹1,299". */
export function formatINR(paise: number): string {
  const rupees = Math.round(paise / 100);
  return inrFormatter.format(rupees);
}

/** Format an ISO timestamp or Date in Asia/Kolkata (IST). */
export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return istDateFormatter.format(date);
}

/** Format an ISO timestamp or Date with time in Asia/Kolkata (IST). */
export function formatDateTime(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return istDateTimeFormatter.format(date);
}

/** Format an ISO timestamp or Date into Month Year in IST, e.g. "Dec 2026". */
export function formatMonthYear(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return istMonthYearFormatter.format(date);
}

/** Relative time string from an ISO timestamp or Date (client / request-time only). */
export function timeAgo(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  return formatDate(date);
}

/** Compute buyer protection fee in paise, rounded to the rupee (mirrors backend money.py). */
export function calculateProtectionFeePaise(
  itemsTotalPaise: number,
  fixedPaise = 1500,
  percent = 5,
): number {
  const pct = Math.round((itemsTotalPaise * percent) / 100);
  const raw = fixedPaise + pct;
  return Math.floor((raw + 50) / 100) * 100;
}

/** Compute flat shipping fee in paise for a package weight in grams. */
export function calculateShippingFeePaise(
  weightGrams: number,
  bands: { max_grams: number; fee_paise: number }[] = [
    { max_grams: 500, fee_paise: 6900 },
    { max_grams: 1000, fee_paise: 8900 },
    { max_grams: 2000, fee_paise: 11900 },
    { max_grams: 999999, fee_paise: 14900 },
  ],
): number {
  for (const band of bands) {
    if (weightGrams <= band.max_grams) return band.fee_paise;
  }
  return bands[bands.length - 1]?.fee_paise ?? 6900;
}
