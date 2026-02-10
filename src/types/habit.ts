export type HabitType = "checkbox" | "quantitative";
export type HabitFrequency = "daily" | "weekly" | "monthly";

export interface Habit {
  id: string;
  name: string;
  description?: string;
  type: HabitType;
  frequency: HabitFrequency;
  targetValue?: number;
  unit?: string;
  color: string;
  createdAt: string;
  archivedAt?: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string; // "YYYY-MM-DD" canonical period start
  completed: boolean;
  value?: number;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
}

export interface AnalyticsDataPoint {
  date: string;
  completionRate: number;
  totalHabits: number;
  completedHabits: number;
}
