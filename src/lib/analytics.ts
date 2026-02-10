import { format, subDays } from "date-fns";
import type { Habit, HabitLog, AnalyticsDataPoint } from "@/types/habit";

export function habitCompletionRate(
  habitId: string,
  logs: HabitLog[],
  days: number
): number {
  let completed = 0;
  for (let i = 0; i < days; i++) {
    const date = format(subDays(new Date(), i), "yyyy-MM-dd");
    const log = logs.find((l) => l.habitId === habitId && l.date === date);
    if (log?.completed) completed++;
  }
  return days > 0 ? Math.round((completed / days) * 100) : 0;
}

export function overallCompletionRate(
  habits: Habit[],
  logs: HabitLog[],
  days: number
): number {
  const dailyHabits = habits.filter(
    (h) => h.frequency === "daily" && !h.archivedAt
  );
  if (dailyHabits.length === 0) return 0;

  let totalSlots = 0;
  let completedSlots = 0;

  for (let i = 0; i < days; i++) {
    const date = format(subDays(new Date(), i), "yyyy-MM-dd");
    for (const habit of dailyHabits) {
      totalSlots++;
      const log = logs.find(
        (l) => l.habitId === habit.id && l.date === date
      );
      if (log?.completed) completedSlots++;
    }
  }

  return totalSlots > 0
    ? Math.round((completedSlots / totalSlots) * 100)
    : 0;
}

export function generateChartData(
  habits: Habit[],
  logs: HabitLog[],
  days: number
): AnalyticsDataPoint[] {
  const dailyHabits = habits.filter(
    (h) => h.frequency === "daily" && !h.archivedAt
  );
  const result: AnalyticsDataPoint[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = format(subDays(new Date(), i), "yyyy-MM-dd");
    const dayLogs = logs.filter((l) => l.date === date);
    const completedCount = dailyHabits.filter((h) =>
      dayLogs.some((l) => l.habitId === h.id && l.completed)
    ).length;

    result.push({
      date,
      completionRate:
        dailyHabits.length > 0
          ? Math.round((completedCount / dailyHabits.length) * 100)
          : 0,
      totalHabits: dailyHabits.length,
      completedHabits: completedCount,
    });
  }

  return result;
}
