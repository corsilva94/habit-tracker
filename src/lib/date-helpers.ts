import {
  format,
  startOfWeek,
  startOfMonth,
  endOfMonth,
  endOfWeek,
  eachDayOfInterval,
  subDays,
  subWeeks,
  subMonths,
  addDays,
  addWeeks,
  addMonths,
  parseISO,
} from "date-fns";
import type { HabitFrequency } from "@/types/habit";

export function getCanonicalDate(
  date: Date,
  frequency: HabitFrequency
): string {
  switch (frequency) {
    case "daily":
      return format(date, "yyyy-MM-dd");
    case "weekly":
      return format(startOfWeek(date, { weekStartsOn: 1 }), "yyyy-MM-dd");
    case "monthly":
      return format(startOfMonth(date), "yyyy-MM-dd");
  }
}

export function formatDateDisplay(date: Date): string {
  return format(date, "EEEE, MMMM d, yyyy");
}

export function formatDateShort(date: Date): string {
  return format(date, "MMM d");
}

export function getPreviousPeriod(
  dateStr: string,
  frequency: HabitFrequency
): string {
  const date = parseISO(dateStr);
  switch (frequency) {
    case "daily":
      return format(subDays(date, 1), "yyyy-MM-dd");
    case "weekly":
      return format(subWeeks(date, 1), "yyyy-MM-dd");
    case "monthly":
      return format(subMonths(date, 1), "yyyy-MM-dd");
  }
}

export function getNextPeriod(
  dateStr: string,
  frequency: HabitFrequency
): string {
  const date = parseISO(dateStr);
  switch (frequency) {
    case "daily":
      return format(addDays(date, 1), "yyyy-MM-dd");
    case "weekly":
      return format(addWeeks(date, 1), "yyyy-MM-dd");
    case "monthly":
      return format(addMonths(date, 1), "yyyy-MM-dd");
  }
}

export function getMonthGrid(year: number, month: number): Date[][] {
  const monthStart = new Date(year, month, 1);
  const start = startOfWeek(startOfMonth(monthStart), { weekStartsOn: 1 });
  const end = endOfWeek(endOfMonth(monthStart), { weekStartsOn: 1 });

  const days = eachDayOfInterval({ start, end });
  const weeks: Date[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  return weeks;
}

export function getWeekDays(date: Date): Date[] {
  const weekStart = startOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({
    start: weekStart,
    end: addDays(weekStart, 6),
  });
}
