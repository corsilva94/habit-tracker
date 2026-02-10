import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { Habit, HabitLog } from "@/types/habit";
import { format } from "date-fns";

interface HabitStore {
  habits: Habit[];
  logs: HabitLog[];

  addHabit: (habit: Omit<Habit, "id" | "createdAt">) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;

  toggleLog: (habitId: string, date: string) => void;
  setLogValue: (habitId: string, date: string, value: number) => void;

  getLog: (habitId: string, date: string) => HabitLog | undefined;
  getLogsForDate: (date: string) => HabitLog[];
  getLogsForHabit: (habitId: string) => HabitLog[];
}

export const useHabitStore = create<HabitStore>()(
  persist(
    (set, get) => ({
      habits: [],
      logs: [],

      addHabit: (habitData) => {
        const habit: Habit = {
          ...habitData,
          id: nanoid(),
          createdAt: format(new Date(), "yyyy-MM-dd"),
        };
        set((state) => ({ habits: [...state.habits, habit] }));
      },

      updateHabit: (id, updates) => {
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id ? { ...h, ...updates } : h
          ),
        }));
      },

      deleteHabit: (id) => {
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id
              ? { ...h, archivedAt: format(new Date(), "yyyy-MM-dd") }
              : h
          ),
        }));
      },

      toggleLog: (habitId, date) => {
        const existing = get().logs.find(
          (l) => l.habitId === habitId && l.date === date
        );
        if (existing) {
          set((state) => ({
            logs: state.logs.map((l) =>
              l.id === existing.id
                ? { ...l, completed: !l.completed }
                : l
            ),
          }));
        } else {
          set((state) => ({
            logs: [
              ...state.logs,
              { id: nanoid(), habitId, date, completed: true },
            ],
          }));
        }
      },

      setLogValue: (habitId, date, value) => {
        const habit = get().habits.find((h) => h.id === habitId);
        if (!habit) return;

        const completed = habit.targetValue
          ? value >= habit.targetValue
          : value > 0;
        const existing = get().logs.find(
          (l) => l.habitId === habitId && l.date === date
        );

        if (existing) {
          set((state) => ({
            logs: state.logs.map((l) =>
              l.id === existing.id ? { ...l, value, completed } : l
            ),
          }));
        } else {
          set((state) => ({
            logs: [
              ...state.logs,
              { id: nanoid(), habitId, date, value, completed },
            ],
          }));
        }
      },

      getLog: (habitId, date) => {
        return get().logs.find(
          (l) => l.habitId === habitId && l.date === date
        );
      },

      getLogsForDate: (date) => {
        return get().logs.filter((l) => l.date === date);
      },

      getLogsForHabit: (habitId) => {
        return get().logs.filter((l) => l.habitId === habitId);
      },
    }),
    {
      name: "habit-tracker-storage",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
);
