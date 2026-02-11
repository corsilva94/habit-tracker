import { vi, beforeEach } from "vitest";

let idCounter = 0;
vi.mock("nanoid", () => ({
  nanoid: () => `test-id-${++idCounter}`,
}));

import { useHabitStore } from "@/stores/habit-store";

function getState() {
  return useHabitStore.getState();
}

beforeEach(() => {
  idCounter = 0;
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 1, 10));
  useHabitStore.setState({ habits: [], logs: [] });
});

afterEach(() => {
  vi.useRealTimers();
});

const baseHabit = {
  name: "Exercise",
  type: "checkbox" as const,
  frequency: "daily" as const,
  color: "#ef4444",
};

describe("addHabit", () => {
  it("adds a habit with generated id and createdAt", () => {
    getState().addHabit(baseHabit);
    const habits = getState().habits;
    expect(habits).toHaveLength(1);
    expect(habits[0]).toMatchObject({
      id: "test-id-1",
      name: "Exercise",
      createdAt: "2026-02-10",
    });
  });

  it("appends to existing habits", () => {
    getState().addHabit(baseHabit);
    getState().addHabit({ ...baseHabit, name: "Read" });
    expect(getState().habits).toHaveLength(2);
    expect(getState().habits[1].name).toBe("Read");
  });
});

describe("updateHabit", () => {
  it("merges updates into the matching habit", () => {
    getState().addHabit(baseHabit);
    const id = getState().habits[0].id;
    getState().updateHabit(id, { name: "Run" });
    expect(getState().habits[0].name).toBe("Run");
    expect(getState().habits[0].color).toBe("#ef4444");
  });

  it("leaves other habits unchanged", () => {
    getState().addHabit(baseHabit);
    getState().addHabit({ ...baseHabit, name: "Read" });
    const id = getState().habits[0].id;
    getState().updateHabit(id, { name: "Run" });
    expect(getState().habits[1].name).toBe("Read");
  });
});

describe("deleteHabit", () => {
  it("sets archivedAt instead of removing", () => {
    getState().addHabit(baseHabit);
    const id = getState().habits[0].id;
    getState().deleteHabit(id);
    expect(getState().habits).toHaveLength(1);
    expect(getState().habits[0].archivedAt).toBe("2026-02-10");
  });

  it("does not affect other habits", () => {
    getState().addHabit(baseHabit);
    getState().addHabit({ ...baseHabit, name: "Read" });
    getState().deleteHabit(getState().habits[0].id);
    expect(getState().habits[1].archivedAt).toBeUndefined();
  });
});

describe("toggleLog", () => {
  it("creates a new completed log when none exists", () => {
    getState().addHabit(baseHabit);
    const id = getState().habits[0].id;
    getState().toggleLog(id, "2026-02-10");
    const logs = getState().logs;
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      habitId: id,
      date: "2026-02-10",
      completed: true,
    });
  });

  it("toggles completed to false on existing log", () => {
    getState().addHabit(baseHabit);
    const id = getState().habits[0].id;
    getState().toggleLog(id, "2026-02-10");
    getState().toggleLog(id, "2026-02-10");
    expect(getState().logs[0].completed).toBe(false);
  });

  it("toggles back to true on third call", () => {
    getState().addHabit(baseHabit);
    const id = getState().habits[0].id;
    getState().toggleLog(id, "2026-02-10");
    getState().toggleLog(id, "2026-02-10");
    getState().toggleLog(id, "2026-02-10");
    expect(getState().logs[0].completed).toBe(true);
  });
});

describe("setLogValue", () => {
  it("does nothing if habit does not exist", () => {
    getState().setLogValue("nonexistent", "2026-02-10", 5);
    expect(getState().logs).toHaveLength(0);
  });

  it("creates a log with value and derives completed from targetValue", () => {
    getState().addHabit({ ...baseHabit, type: "quantitative", targetValue: 5 });
    const id = getState().habits[0].id;
    getState().setLogValue(id, "2026-02-10", 3);
    expect(getState().logs[0]).toMatchObject({
      value: 3,
      completed: false,
    });
  });

  it("marks completed when value meets targetValue", () => {
    getState().addHabit({ ...baseHabit, type: "quantitative", targetValue: 5 });
    const id = getState().habits[0].id;
    getState().setLogValue(id, "2026-02-10", 5);
    expect(getState().logs[0].completed).toBe(true);
  });

  it("marks completed when value exceeds targetValue", () => {
    getState().addHabit({ ...baseHabit, type: "quantitative", targetValue: 5 });
    const id = getState().habits[0].id;
    getState().setLogValue(id, "2026-02-10", 7);
    expect(getState().logs[0].completed).toBe(true);
  });

  it("uses value > 0 when no targetValue is set", () => {
    getState().addHabit({ ...baseHabit, type: "quantitative" });
    const id = getState().habits[0].id;
    getState().setLogValue(id, "2026-02-10", 1);
    expect(getState().logs[0].completed).toBe(true);
    getState().setLogValue(id, "2026-02-10", 0);
    expect(getState().logs[0].completed).toBe(false);
  });

  it("updates existing log instead of creating a new one", () => {
    getState().addHabit({ ...baseHabit, type: "quantitative", targetValue: 10 });
    const id = getState().habits[0].id;
    getState().setLogValue(id, "2026-02-10", 3);
    getState().setLogValue(id, "2026-02-10", 7);
    expect(getState().logs).toHaveLength(1);
    expect(getState().logs[0].value).toBe(7);
  });
});

describe("getLog", () => {
  it("returns the matching log", () => {
    getState().addHabit(baseHabit);
    const id = getState().habits[0].id;
    getState().toggleLog(id, "2026-02-10");
    const log = getState().getLog(id, "2026-02-10");
    expect(log).toBeDefined();
    expect(log!.habitId).toBe(id);
  });

  it("returns undefined when no log matches", () => {
    expect(getState().getLog("x", "2026-02-10")).toBeUndefined();
  });
});

describe("getLogsForDate", () => {
  it("returns all logs for a given date", () => {
    getState().addHabit(baseHabit);
    getState().addHabit({ ...baseHabit, name: "Read" });
    const [h1, h2] = getState().habits;
    getState().toggleLog(h1.id, "2026-02-10");
    getState().toggleLog(h2.id, "2026-02-10");
    getState().toggleLog(h1.id, "2026-02-09");
    expect(getState().getLogsForDate("2026-02-10")).toHaveLength(2);
    expect(getState().getLogsForDate("2026-02-09")).toHaveLength(1);
  });
});

describe("getLogsForHabit", () => {
  it("returns all logs for a given habit", () => {
    getState().addHabit(baseHabit);
    const id = getState().habits[0].id;
    getState().toggleLog(id, "2026-02-10");
    getState().toggleLog(id, "2026-02-09");
    expect(getState().getLogsForHabit(id)).toHaveLength(2);
  });
});
