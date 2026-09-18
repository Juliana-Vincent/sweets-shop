import type { ShopSettings } from "./strapi";

export type PickupRules = {
  minLeadTimeDays: number;
  bookingWindowDays: number;
  weekdays: number[]; // 0 = Sunday … 6 = Saturday
  closedDates: string[]; // YYYY-MM-DD
};

export function toPickupRules(s: ShopSettings): PickupRules {
  const days = [
    s.pickupSunday,
    s.pickupMonday,
    s.pickupTuesday,
    s.pickupWednesday,
    s.pickupThursday,
    s.pickupFriday,
    s.pickupSaturday,
  ];

  return {
    minLeadTimeDays: s.minLeadTimeDays ?? 2,
    bookingWindowDays: s.bookingWindowDays ?? 30,
    weekdays: days.flatMap((open, i) => (open ? [i] : [])),
    closedDates: (s.closedDates ?? []).map((c) => c.date),
  };
}

export function todayInPrague() {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Prague",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getPickupDates(rules: PickupRules, productLeadTime: number, today = todayInPrague()) {
  const lead = Math.max(rules.minLeadTimeDays, productLeadTime);
  const last = Math.max(lead, rules.bookingWindowDays);
  const dates: string[] = [];

  for (let i = lead; i <= last; i++) {
    const date = addDays(today, i);
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    if (rules.weekdays.includes(weekday) && !rules.closedDates.includes(date)) {
      dates.push(date);
    }
  }

  return dates;
}