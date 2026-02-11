import { vi } from "vitest";
import {
  habitCompletionRate,
  overallCompletionRate,
  generateChartData,
} from "@/lib/analytics";
import type { Habit, HabitLog } from "@/types/habit";

// Helper function to create habit fixtures
function createHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: "habit-1",
    name: "Test Habit",
    type: "checkbox",
    frequency: "daily",
    color: "#3b82f6",
    createdAt: "2026-01-01",
    ...overrides,
  };
}

// Helper function to create habit log fixtures
function createLog(overrides: Partial<HabitLog> = {}): HabitLog {
  return {
    id: "log-1",
    habitId: "habit-1",
    date: "2026-02-10",
    completed: true,
    ...overrides,
  };
}

describe("analytics", () => {
  beforeEach(() => {
    // Set fixed time to Feb 10, 2026 for consistent date calculations
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 1, 10)); // Month is 0-indexed: 1 = February
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("habitCompletionRate", () => {
    it("returns 0 when days is 0", () => {
      const logs = [createLog()];
      const rate = habitCompletionRate("habit-1", logs, 0);
      expect(rate).toBe(0);
    });

    it("returns 0 when there are no matching logs", () => {
      const logs: HabitLog[] = [];
      const rate = habitCompletionRate("habit-1", logs, 10);
      expect(rate).toBe(0);
    });

    it("returns 0 when logs exist but none are completed", () => {
      const logs = [
        createLog({ date: "2026-02-10", completed: false }),
        createLog({ id: "log-2", date: "2026-02-09", completed: false }),
      ];
      const rate = habitCompletionRate("habit-1", logs, 2);
      expect(rate).toBe(0);
    });

    it("returns 100 when all days are completed", () => {
      const logs = [
        createLog({ date: "2026-02-10", completed: true }),
        createLog({ id: "log-2", date: "2026-02-09", completed: true }),
        createLog({ id: "log-3", date: "2026-02-08", completed: true }),
      ];
      const rate = habitCompletionRate("habit-1", logs, 3);
      expect(rate).toBe(100);
    });

    it("returns 30 when 3 out of 10 days are completed", () => {
      const logs = [
        createLog({ date: "2026-02-10", completed: true }),
        createLog({ id: "log-2", date: "2026-02-08", completed: true }),
        createLog({ id: "log-3", date: "2026-02-05", completed: true }),
      ];
      const rate = habitCompletionRate("habit-1", logs, 10);
      expect(rate).toBe(30);
    });

    it("only counts logs for the specified habitId", () => {
      const logs = [
        createLog({ habitId: "habit-1", date: "2026-02-10", completed: true }),
        createLog({
          id: "log-2",
          habitId: "habit-2",
          date: "2026-02-09",
          completed: true,
        }),
      ];
      const rate = habitCompletionRate("habit-1", logs, 2);
      expect(rate).toBe(50); // Only 1 out of 2 days for habit-1
    });

    it("looks back from current date correctly", () => {
      // Current date is 2026-02-10
      // Looking back 3 days means checking: 2026-02-10, 2026-02-09, 2026-02-08
      const logs = [
        createLog({ date: "2026-02-10", completed: true }),
        createLog({ id: "log-2", date: "2026-02-09", completed: true }),
        createLog({ id: "log-3", date: "2026-02-07", completed: true }), // Outside range
      ];
      const rate = habitCompletionRate("habit-1", logs, 3);
      expect(rate).toBe(67); // 2 out of 3 = 66.67, rounded to 67
    });
  });

  describe("overallCompletionRate", () => {
    it("returns 0 when habits array is empty", () => {
      const habits: Habit[] = [];
      const logs: HabitLog[] = [];
      const rate = overallCompletionRate(habits, logs, 5);
      expect(rate).toBe(0);
    });

    it("returns 0 when there are only weekly habits (no daily habits)", () => {
      const habits = [
        createHabit({ frequency: "weekly" }),
        createHabit({ id: "habit-2", frequency: "monthly" }),
      ];
      const logs: HabitLog[] = [];
      const rate = overallCompletionRate(habits, logs, 5);
      expect(rate).toBe(0);
    });

    it("excludes archived habits from calculation", () => {
      const habits = [
        createHabit({ id: "habit-1", frequency: "daily" }),
        createHabit({
          id: "habit-2",
          frequency: "daily",
          archivedAt: "2026-02-01",
        }),
      ];
      const logs = [
        createLog({ habitId: "habit-1", date: "2026-02-10", completed: true }),
        createLog({
          id: "log-2",
          habitId: "habit-2",
          date: "2026-02-10",
          completed: true,
        }),
      ];
      // Only habit-1 should count, so 1 completed out of 1 slot = 100%
      const rate = overallCompletionRate(habits, logs, 1);
      expect(rate).toBe(100);
    });

    it("calculates correct percentage for 2 daily habits over 5 days with partial completion", () => {
      const habits = [
        createHabit({ id: "habit-1", frequency: "daily" }),
        createHabit({ id: "habit-2", frequency: "daily" }),
      ];
      // Total slots: 2 habits × 5 days = 10 slots
      // Completed: 7 slots
      const logs = [
        // Feb 10: both completed (2)
        createLog({ habitId: "habit-1", date: "2026-02-10", completed: true }),
        createLog({
          id: "log-2",
          habitId: "habit-2",
          date: "2026-02-10",
          completed: true,
        }),
        // Feb 09: habit-1 only (1)
        createLog({
          id: "log-3",
          habitId: "habit-1",
          date: "2026-02-09",
          completed: true,
        }),
        // Feb 08: both completed (2)
        createLog({
          id: "log-4",
          habitId: "habit-1",
          date: "2026-02-08",
          completed: true,
        }),
        createLog({
          id: "log-5",
          habitId: "habit-2",
          date: "2026-02-08",
          completed: true,
        }),
        // Feb 07: habit-2 only (1)
        createLog({
          id: "log-6",
          habitId: "habit-2",
          date: "2026-02-07",
          completed: true,
        }),
        // Feb 06: habit-1 only (1)
        createLog({
          id: "log-7",
          habitId: "habit-1",
          date: "2026-02-06",
          completed: true,
        }),
      ];
      const rate = overallCompletionRate(habits, logs, 5);
      expect(rate).toBe(70); // 7/10 = 0.7 = 70%
    });

    it("returns 0 when days is 0", () => {
      const habits = [createHabit({ frequency: "daily" })];
      const logs = [createLog({ completed: true })];
      const rate = overallCompletionRate(habits, logs, 0);
      expect(rate).toBe(0);
    });

    it("ignores logs with completed: false", () => {
      const habits = [createHabit({ frequency: "daily" })];
      const logs = [
        createLog({ date: "2026-02-10", completed: false }),
        createLog({ id: "log-2", date: "2026-02-09", completed: false }),
      ];
      const rate = overallCompletionRate(habits, logs, 2);
      expect(rate).toBe(0);
    });
  });

  describe("generateChartData", () => {
    it("returns an array with length equal to days parameter", () => {
      const habits = [createHabit({ frequency: "daily" })];
      const logs: HabitLog[] = [];

      const data7 = generateChartData(habits, logs, 7);
      expect(data7).toHaveLength(7);

      const data30 = generateChartData(habits, logs, 30);
      expect(data30).toHaveLength(30);

      const data0 = generateChartData(habits, logs, 0);
      expect(data0).toHaveLength(0);
    });

    it("returns dates in ascending order (oldest first)", () => {
      const habits = [createHabit({ frequency: "daily" })];
      const logs: HabitLog[] = [];

      const data = generateChartData(habits, logs, 5);
      // Should be: Feb 6, 7, 8, 9, 10
      expect(data[0].date).toBe("2026-02-06");
      expect(data[1].date).toBe("2026-02-07");
      expect(data[2].date).toBe("2026-02-08");
      expect(data[3].date).toBe("2026-02-09");
      expect(data[4].date).toBe("2026-02-10");
    });

    it("calculates correct completionRate for each day", () => {
      const habits = [
        createHabit({ id: "habit-1", frequency: "daily" }),
        createHabit({ id: "habit-2", frequency: "daily" }),
      ];
      const logs = [
        // Feb 10: 2/2 completed = 100%
        createLog({ habitId: "habit-1", date: "2026-02-10", completed: true }),
        createLog({
          id: "log-2",
          habitId: "habit-2",
          date: "2026-02-10",
          completed: true,
        }),
        // Feb 09: 1/2 completed = 50%
        createLog({
          id: "log-3",
          habitId: "habit-1",
          date: "2026-02-09",
          completed: true,
        }),
        // Feb 08: 0/2 completed = 0%
        // No logs
      ];

      const data = generateChartData(habits, logs, 3);

      expect(data[0]).toEqual({
        date: "2026-02-08",
        completionRate: 0,
        totalHabits: 2,
        completedHabits: 0,
      });
      expect(data[1]).toEqual({
        date: "2026-02-09",
        completionRate: 50,
        totalHabits: 2,
        completedHabits: 1,
      });
      expect(data[2]).toEqual({
        date: "2026-02-10",
        completionRate: 100,
        totalHabits: 2,
        completedHabits: 2,
      });
    });

    it("returns completionRate 0 for all entries when no daily habits exist", () => {
      const habits = [
        createHabit({ frequency: "weekly" }),
        createHabit({ id: "habit-2", frequency: "monthly" }),
      ];
      const logs = [
        createLog({ date: "2026-02-10", completed: true }),
        createLog({ id: "log-2", date: "2026-02-09", completed: true }),
      ];

      const data = generateChartData(habits, logs, 3);

      expect(data).toHaveLength(3);
      data.forEach((point) => {
        expect(point.completionRate).toBe(0);
        expect(point.totalHabits).toBe(0);
        expect(point.completedHabits).toBe(0);
      });
    });

    it("excludes archived habits from chart data", () => {
      const habits = [
        createHabit({ id: "habit-1", frequency: "daily" }),
        createHabit({
          id: "habit-2",
          frequency: "daily",
          archivedAt: "2026-02-01",
        }),
      ];
      const logs = [
        createLog({ habitId: "habit-1", date: "2026-02-10", completed: true }),
        createLog({
          id: "log-2",
          habitId: "habit-2",
          date: "2026-02-10",
          completed: true,
        }),
      ];

      const data = generateChartData(habits, logs, 1);

      // Should only count habit-1
      expect(data[0]).toEqual({
        date: "2026-02-10",
        completionRate: 100,
        totalHabits: 1,
        completedHabits: 1,
      });
    });

    it("handles rounding correctly for non-whole percentages", () => {
      const habits = [
        createHabit({ id: "habit-1", frequency: "daily" }),
        createHabit({ id: "habit-2", frequency: "daily" }),
        createHabit({ id: "habit-3", frequency: "daily" }),
      ];
      const logs = [
        // 1 out of 3 completed = 33.33...% should round to 33
        createLog({ habitId: "habit-1", date: "2026-02-10", completed: true }),
      ];

      const data = generateChartData(habits, logs, 1);

      expect(data[0].completionRate).toBe(33);
    });

    it("ignores logs with completed: false", () => {
      const habits = [
        createHabit({ id: "habit-1", frequency: "daily" }),
        createHabit({ id: "habit-2", frequency: "daily" }),
      ];
      const logs = [
        createLog({ habitId: "habit-1", date: "2026-02-10", completed: false }),
        createLog({
          id: "log-2",
          habitId: "habit-2",
          date: "2026-02-10",
          completed: true,
        }),
      ];

      const data = generateChartData(habits, logs, 1);

      expect(data[0]).toEqual({
        date: "2026-02-10",
        completionRate: 50, // Only habit-2 counted
        totalHabits: 2,
        completedHabits: 1,
      });
    });

    it("correctly handles multiple days with varying completion", () => {
      const habits = [createHabit({ frequency: "daily" })];
      const logs = [
        createLog({ date: "2026-02-10", completed: true }),
        createLog({ id: "log-2", date: "2026-02-08", completed: true }),
        // Feb 09 and 07 have no completed logs
      ];

      const data = generateChartData(habits, logs, 4);

      expect(data).toEqual([
        {
          date: "2026-02-07",
          completionRate: 0,
          totalHabits: 1,
          completedHabits: 0,
        },
        {
          date: "2026-02-08",
          completionRate: 100,
          totalHabits: 1,
          completedHabits: 1,
        },
        {
          date: "2026-02-09",
          completionRate: 0,
          totalHabits: 1,
          completedHabits: 0,
        },
        {
          date: "2026-02-10",
          completionRate: 100,
          totalHabits: 1,
          completedHabits: 1,
        },
      ]);
    });
  });
});
