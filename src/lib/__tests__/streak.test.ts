import { calculateStreak } from "@/lib/streak";
import type { Habit, HabitLog, HabitFrequency } from "@/types/habit";

// Test fixtures
let habitIdCounter = 0;
let logIdCounter = 0;

function createHabit(frequency: HabitFrequency, overrides?: Partial<Habit>): Habit {
  habitIdCounter++;
  return {
    id: `habit-${habitIdCounter}`,
    name: `Test Habit ${habitIdCounter}`,
    type: "checkbox",
    frequency,
    color: "#3b82f6",
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

function createLog(
  habitId: string,
  date: string,
  completed: boolean = true,
  overrides?: Partial<HabitLog>
): HabitLog {
  logIdCounter++;
  return {
    id: `log-${logIdCounter}`,
    habitId,
    date,
    completed,
    ...overrides,
  };
}

describe("calculateStreak", () => {
  beforeEach(() => {
    habitIdCounter = 0;
    logIdCounter = 0;
  });

  describe("edge cases", () => {
    it("returns zero streaks when logs array is empty", () => {
      const habit = createHabit("daily");
      const result = calculateStreak([], habit);

      expect(result).toEqual({
        currentStreak: 0,
        longestStreak: 0,
      });
    });

    it("returns zero streaks when logs are for a different habit", () => {
      const habit1 = createHabit("daily");
      const habit2 = createHabit("daily");
      const logs = [
        createLog(habit2.id, "2026-02-10"),
        createLog(habit2.id, "2026-02-09"),
        createLog(habit2.id, "2026-02-08"),
      ];

      const result = calculateStreak(logs, habit1, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 0,
        longestStreak: 0,
      });
    });

    it("returns zero streaks when all logs are marked as not completed", () => {
      const habit = createHabit("daily");
      const logs = [
        createLog(habit.id, "2026-02-10", false),
        createLog(habit.id, "2026-02-09", false),
        createLog(habit.id, "2026-02-08", false),
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 0,
        longestStreak: 0,
      });
    });

    it("returns streak of 1 when only reference date is completed", () => {
      const habit = createHabit("daily");
      const logs = [createLog(habit.id, "2026-02-10")];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 1,
        longestStreak: 1,
      });
    });
  });

  describe("daily frequency", () => {
    it("calculates streak when 3 consecutive days ending on reference date", () => {
      const habit = createHabit("daily");
      const logs = [
        createLog(habit.id, "2026-02-10"),
        createLog(habit.id, "2026-02-09"),
        createLog(habit.id, "2026-02-08"),
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 3,
        longestStreak: 3,
      });
    });

    it("calculates streak when 3 consecutive days ending day before reference date", () => {
      const habit = createHabit("daily");
      const logs = [
        createLog(habit.id, "2026-02-09"),
        createLog(habit.id, "2026-02-08"),
        createLog(habit.id, "2026-02-07"),
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 3,
        longestStreak: 3,
      });
    });

    it("handles gap in completions correctly for current streak", () => {
      const habit = createHabit("daily");
      const logs = [
        createLog(habit.id, "2026-02-10"),
        createLog(habit.id, "2026-02-09"),
        createLog(habit.id, "2026-02-08"),
        // Gap on Feb 7
        createLog(habit.id, "2026-02-06"),
        createLog(habit.id, "2026-02-05"),
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 3,
        longestStreak: 3,
      });
    });

    it("tracks longest streak when it differs from current streak", () => {
      const habit = createHabit("daily");
      const logs = [
        // Current streak: 2 days
        createLog(habit.id, "2026-02-10"),
        createLog(habit.id, "2026-02-09"),
        // Gap on Feb 8
        // Past streak: 5 days
        createLog(habit.id, "2026-02-07"),
        createLog(habit.id, "2026-02-06"),
        createLog(habit.id, "2026-02-05"),
        createLog(habit.id, "2026-02-04"),
        createLog(habit.id, "2026-02-03"),
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 2,
        longestStreak: 5,
      });
    });

    it("handles multiple gaps and finds longest streak", () => {
      const habit = createHabit("daily");
      const logs = [
        // Current: 1 day
        createLog(habit.id, "2026-02-10"),
        // Gap
        // Streak: 3 days
        createLog(habit.id, "2026-02-08"),
        createLog(habit.id, "2026-02-07"),
        createLog(habit.id, "2026-02-06"),
        // Gap
        // Streak: 2 days
        createLog(habit.id, "2026-02-04"),
        createLog(habit.id, "2026-02-03"),
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 1,
        longestStreak: 3,
      });
    });
  });

  describe("weekly frequency", () => {
    it("calculates streak for 3 consecutive weeks", () => {
      const habit = createHabit("weekly");
      // Feb 10, 2026 is a Tuesday
      // Weekly habits use Monday as canonical date
      const logs = [
        createLog(habit.id, "2026-02-09"), // Week of Feb 9 (Monday)
        createLog(habit.id, "2026-02-02"), // Week of Feb 2 (Monday)
        createLog(habit.id, "2026-01-26"), // Week of Jan 26 (Monday)
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 3,
        longestStreak: 3,
      });
    });

    it("handles gap in weekly streak", () => {
      const habit = createHabit("weekly");
      const logs = [
        createLog(habit.id, "2026-02-09"), // Current week
        createLog(habit.id, "2026-02-02"), // Last week
        // Gap: week of Jan 26
        createLog(habit.id, "2026-01-19"), // 3 weeks ago
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 2,
        longestStreak: 2,
      });
    });

    it("tracks longest weekly streak when past streak is longer", () => {
      const habit = createHabit("weekly");
      const logs = [
        // Current: 1 week
        createLog(habit.id, "2026-02-09"),
        // Gap
        // Past: 4 weeks
        createLog(habit.id, "2026-01-26"),
        createLog(habit.id, "2026-01-19"),
        createLog(habit.id, "2026-01-12"),
        createLog(habit.id, "2026-01-05"),
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 1,
        longestStreak: 4,
      });
    });
  });

  describe("monthly frequency", () => {
    it("calculates streak for 3 consecutive months", () => {
      const habit = createHabit("monthly");
      const logs = [
        createLog(habit.id, "2026-02-01"), // February
        createLog(habit.id, "2026-01-01"), // January
        createLog(habit.id, "2025-12-01"), // December
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 3,
        longestStreak: 3,
      });
    });

    it("handles gap in monthly streak", () => {
      const habit = createHabit("monthly");
      const logs = [
        createLog(habit.id, "2026-02-01"), // Current month
        createLog(habit.id, "2026-01-01"), // Last month
        // Gap: December 2025
        createLog(habit.id, "2025-11-01"), // November
        createLog(habit.id, "2025-10-01"), // October
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 2,
        longestStreak: 2,
      });
    });

    it("tracks longest monthly streak when past streak is longer", () => {
      const habit = createHabit("monthly");
      const logs = [
        // Current: 2 months
        createLog(habit.id, "2026-02-01"),
        createLog(habit.id, "2026-01-01"),
        // Gap
        // Past: 3 months
        createLog(habit.id, "2025-11-01"),
        createLog(habit.id, "2025-10-01"),
        createLog(habit.id, "2025-09-01"),
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 2,
        longestStreak: 3,
      });
    });
  });

  describe("current streak boundary conditions", () => {
    it("counts current streak starting from yesterday when today is not completed", () => {
      const habit = createHabit("daily");
      const logs = [
        // Today (Feb 10) not completed
        createLog(habit.id, "2026-02-09"),
        createLog(habit.id, "2026-02-08"),
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 2,
        longestStreak: 2,
      });
    });

    it("returns zero current streak when last completion was 2+ periods ago", () => {
      const habit = createHabit("daily");
      const logs = [
        createLog(habit.id, "2026-02-07"), // 3 days ago
        createLog(habit.id, "2026-02-06"),
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 0,
        longestStreak: 2,
      });
    });
  });

  describe("mixed completed and incomplete logs", () => {
    it("only counts completed logs for streak calculation", () => {
      const habit = createHabit("daily");
      const logs = [
        createLog(habit.id, "2026-02-10", true),
        createLog(habit.id, "2026-02-09", false), // Not completed
        createLog(habit.id, "2026-02-08", true),
        createLog(habit.id, "2026-02-07", true),
      ];

      const result = calculateStreak(logs, habit, new Date(2026, 1, 10));

      expect(result).toEqual({
        currentStreak: 1,
        longestStreak: 2,
      });
    });
  });
});
