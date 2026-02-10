import { format, parseISO, subDays, subWeeks, subMonths, addDays, addWeeks, addMonths } from "date-fns";
import type { Habit, HabitLog, StreakInfo, HabitFrequency } from "@/types/habit";
import { getCanonicalDate } from "./date-helpers";

function getPrevPeriod(dateStr: string, frequency: HabitFrequency): string {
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

function getNextPeriodStr(dateStr: string, frequency: HabitFrequency): string {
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

export function calculateStreak(
  logs: HabitLog[],
  habit: Habit,
  referenceDate: Date = new Date()
): StreakInfo {
  const completedDates = new Set(
    logs
      .filter((l) => l.habitId === habit.id && l.completed)
      .map((l) => l.date)
  );

  // Current streak: walk backwards from today
  let currentStreak = 0;
  let cursor = getCanonicalDate(referenceDate, habit.frequency);

  // If today isn't completed, start from the previous period
  if (!completedDates.has(cursor)) {
    cursor = getPrevPeriod(cursor, habit.frequency);
  }

  while (completedDates.has(cursor)) {
    currentStreak++;
    cursor = getPrevPeriod(cursor, habit.frequency);
  }

  // Longest streak: walk through sorted dates counting consecutive runs
  const sortedAsc = [...completedDates].sort();
  let longestStreak = 0;
  let runLength = 0;
  let expectedDate: string | null = null;

  for (const date of sortedAsc) {
    if (expectedDate === null || date === expectedDate) {
      runLength++;
    } else {
      runLength = 1;
    }
    longestStreak = Math.max(longestStreak, runLength);
    expectedDate = getNextPeriodStr(date, habit.frequency);
  }

  return { currentStreak, longestStreak };
}
