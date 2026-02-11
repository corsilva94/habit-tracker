import { format } from "date-fns";
import {
  getCanonicalDate,
  formatDateDisplay,
  formatDateShort,
  getPreviousPeriod,
  getNextPeriod,
  getMonthGrid,
  getWeekDays,
} from "@/lib/date-helpers";

describe("getCanonicalDate", () => {
  const testDate = new Date(2026, 1, 10);

  it("returns yyyy-MM-dd format for daily frequency", () => {
    expect(getCanonicalDate(testDate, "daily")).toBe("2026-02-10");
  });

  it("returns Monday of the week for weekly frequency", () => {
    expect(getCanonicalDate(testDate, "weekly")).toBe("2026-02-09");
  });

  it("returns first day of month for monthly frequency", () => {
    expect(getCanonicalDate(testDate, "monthly")).toBe("2026-02-01");
  });

  it("handles weekly normalization for a Monday", () => {
    const monday = new Date(2026, 1, 9);
    expect(getCanonicalDate(monday, "weekly")).toBe("2026-02-09");
  });

  it("handles weekly normalization for a Sunday", () => {
    const sunday = new Date(2026, 1, 15);
    expect(getCanonicalDate(sunday, "weekly")).toBe("2026-02-09");
  });

  it("handles month boundary for daily", () => {
    const lastDay = new Date(2026, 0, 31);
    expect(getCanonicalDate(lastDay, "daily")).toBe("2026-01-31");
  });

  it("handles year boundary for daily", () => {
    const newYear = new Date(2026, 0, 1);
    expect(getCanonicalDate(newYear, "daily")).toBe("2026-01-01");
  });

  it("handles leap year February for monthly", () => {
    const leapFeb = new Date(2024, 1, 29);
    expect(getCanonicalDate(leapFeb, "monthly")).toBe("2024-02-01");
  });
});

describe("formatDateDisplay", () => {
  it("formats date as full display format", () => {
    const date = new Date(2026, 1, 10);
    expect(formatDateDisplay(date)).toBe("Tuesday, February 10, 2026");
  });

  it("handles first day of year", () => {
    const date = new Date(2026, 0, 1);
    expect(formatDateDisplay(date)).toBe("Thursday, January 1, 2026");
  });

  it("handles last day of year", () => {
    const date = new Date(2026, 11, 31);
    expect(formatDateDisplay(date)).toBe("Thursday, December 31, 2026");
  });
});

describe("formatDateShort", () => {
  it("formats date as short format", () => {
    const date = new Date(2026, 1, 10);
    expect(formatDateShort(date)).toBe("Feb 10");
  });

  it("handles single digit days", () => {
    const date = new Date(2026, 2, 1);
    expect(formatDateShort(date)).toBe("Mar 1");
  });

  it("handles December dates", () => {
    const date = new Date(2026, 11, 25);
    expect(formatDateShort(date)).toBe("Dec 25");
  });
});

describe("getPreviousPeriod", () => {
  it("returns previous day for daily frequency", () => {
    expect(getPreviousPeriod("2026-02-10", "daily")).toBe("2026-02-09");
  });

  it("returns previous week for weekly frequency", () => {
    expect(getPreviousPeriod("2026-02-09", "weekly")).toBe("2026-02-02");
  });

  it("returns previous month for monthly frequency", () => {
    expect(getPreviousPeriod("2026-02-01", "monthly")).toBe("2026-01-01");
  });

  it("handles month boundary for daily", () => {
    expect(getPreviousPeriod("2026-02-01", "daily")).toBe("2026-01-31");
  });

  it("handles year boundary for daily", () => {
    expect(getPreviousPeriod("2026-01-01", "daily")).toBe("2025-12-31");
  });

  it("handles year boundary for monthly", () => {
    expect(getPreviousPeriod("2026-01-01", "monthly")).toBe("2025-12-01");
  });

  it("handles leap year February for monthly", () => {
    expect(getPreviousPeriod("2024-03-01", "monthly")).toBe("2024-02-01");
  });

  it("handles weekly crossing month boundary", () => {
    expect(getPreviousPeriod("2026-03-02", "weekly")).toBe("2026-02-23");
  });
});

describe("getNextPeriod", () => {
  it("returns next day for daily frequency", () => {
    expect(getNextPeriod("2026-02-10", "daily")).toBe("2026-02-11");
  });

  it("returns next week for weekly frequency", () => {
    expect(getNextPeriod("2026-02-09", "weekly")).toBe("2026-02-16");
  });

  it("returns next month for monthly frequency", () => {
    expect(getNextPeriod("2026-02-01", "monthly")).toBe("2026-03-01");
  });

  it("handles month boundary for daily", () => {
    expect(getNextPeriod("2026-01-31", "daily")).toBe("2026-02-01");
  });

  it("handles year boundary for daily", () => {
    expect(getNextPeriod("2025-12-31", "daily")).toBe("2026-01-01");
  });

  it("handles year boundary for monthly", () => {
    expect(getNextPeriod("2025-12-01", "monthly")).toBe("2026-01-01");
  });

  it("handles leap year February end for daily", () => {
    expect(getNextPeriod("2024-02-29", "daily")).toBe("2024-03-01");
  });

  it("handles weekly crossing month boundary", () => {
    expect(getNextPeriod("2026-02-23", "weekly")).toBe("2026-03-02");
  });
});

describe("getMonthGrid", () => {
  it("returns weeks array with 7 days per week", () => {
    const grid = getMonthGrid(2026, 1);
    grid.forEach((week) => {
      expect(week).toHaveLength(7);
    });
  });

  it("first day of first week is a Monday", () => {
    const grid = getMonthGrid(2026, 1);
    const firstDay = grid[0][0];
    const dayOfWeek = firstDay.getDay();
    expect(dayOfWeek).toBe(1);
  });

  it("last day of last week is a Sunday", () => {
    const grid = getMonthGrid(2026, 1);
    const lastWeek = grid[grid.length - 1];
    const lastDay = lastWeek[6];
    const dayOfWeek = lastDay.getDay();
    expect(dayOfWeek).toBe(0);
  });

  it("covers the full month of February 2026", () => {
    const grid = getMonthGrid(2026, 1);
    const allDates = grid.flat();
    const febDates = allDates.filter(
      (d) => d.getMonth() === 1 && d.getFullYear() === 2026
    );
    expect(febDates).toHaveLength(28);
  });

  it("includes padding days from previous and next months", () => {
    const grid = getMonthGrid(2026, 1);
    const allDates = grid.flat();
    const hasPreviousMonth = allDates.some((d) => d.getMonth() === 0);
    const hasNextMonth = allDates.some((d) => d.getMonth() === 2);
    expect(hasPreviousMonth).toBe(true);
    expect(hasNextMonth).toBe(true);
  });

  it("handles January with correct padding", () => {
    const grid = getMonthGrid(2026, 0);
    const firstDay = grid[0][0];
    expect(format(firstDay, "yyyy-MM-dd")).toBe("2025-12-29");
  });

  it("handles December with correct padding", () => {
    const grid = getMonthGrid(2026, 11);
    const lastWeek = grid[grid.length - 1];
    const lastDay = lastWeek[6];
    expect(format(lastDay, "yyyy-MM-dd")).toBe("2027-01-03");
  });

  it("handles leap year February 2024", () => {
    const grid = getMonthGrid(2024, 1);
    const allDates = grid.flat();
    const febDates = allDates.filter(
      (d) => d.getMonth() === 1 && d.getFullYear() === 2024
    );
    expect(febDates).toHaveLength(29);
  });

  it("handles month starting on Monday", () => {
    const grid = getMonthGrid(2026, 2);
    const firstDay = grid[0][0];
    expect(format(firstDay, "yyyy-MM-dd")).toBe("2026-02-23");
  });

  it("returns 4-6 weeks depending on month layout", () => {
    const feb2026 = getMonthGrid(2026, 1);
    expect(feb2026.length).toBeGreaterThanOrEqual(4);
    expect(feb2026.length).toBeLessThanOrEqual(6);
  });
});

describe("getWeekDays", () => {
  it("returns 7 days", () => {
    const date = new Date(2026, 1, 10);
    const days = getWeekDays(date);
    expect(days).toHaveLength(7);
  });

  it("first day is Monday", () => {
    const date = new Date(2026, 1, 10);
    const days = getWeekDays(date);
    expect(days[0].getDay()).toBe(1);
  });

  it("last day is Sunday", () => {
    const date = new Date(2026, 1, 10);
    const days = getWeekDays(date);
    expect(days[6].getDay()).toBe(0);
  });

  it("returns correct week for a Tuesday", () => {
    const tuesday = new Date(2026, 1, 10);
    const days = getWeekDays(tuesday);
    expect(format(days[0], "yyyy-MM-dd")).toBe("2026-02-09");
    expect(format(days[6], "yyyy-MM-dd")).toBe("2026-02-15");
  });

  it("returns correct week for a Monday", () => {
    const monday = new Date(2026, 1, 9);
    const days = getWeekDays(monday);
    expect(format(days[0], "yyyy-MM-dd")).toBe("2026-02-09");
    expect(format(days[6], "yyyy-MM-dd")).toBe("2026-02-15");
  });

  it("returns correct week for a Sunday", () => {
    const sunday = new Date(2026, 1, 15);
    const days = getWeekDays(sunday);
    expect(format(days[0], "yyyy-MM-dd")).toBe("2026-02-09");
    expect(format(days[6], "yyyy-MM-dd")).toBe("2026-02-15");
  });

  it("handles week crossing month boundary", () => {
    const date = new Date(2026, 1, 1);
    const days = getWeekDays(date);
    expect(format(days[0], "yyyy-MM-dd")).toBe("2026-01-26");
    expect(format(days[6], "yyyy-MM-dd")).toBe("2026-02-01");
  });

  it("handles week crossing year boundary", () => {
    const date = new Date(2026, 0, 1);
    const days = getWeekDays(date);
    expect(format(days[0], "yyyy-MM-dd")).toBe("2025-12-29");
    expect(format(days[6], "yyyy-MM-dd")).toBe("2026-01-04");
  });

  it("days are consecutive", () => {
    const date = new Date(2026, 1, 10);
    const days = getWeekDays(date);
    for (let i = 1; i < days.length; i++) {
      const diff = days[i].getTime() - days[i - 1].getTime();
      const oneDayInMs = 24 * 60 * 60 * 1000;
      expect(diff).toBe(oneDayInMs);
    }
  });
});
