"use client";

import { useMemo } from "react";
import { format, isSameDay, startOfToday } from "date-fns";
import { useHabitStore } from "@/stores/habit-store";
import { getWeekDays, getCanonicalDate } from "@/lib/date-helpers";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Minus, Plus } from "lucide-react";

interface WeeklyViewProps {
  date: Date;
}

export function WeeklyView({ date }: WeeklyViewProps) {
  const allHabits = useHabitStore((s) => s.habits);
  const habits = useMemo(() => allHabits.filter((h) => !h.archivedAt), [allHabits]);
  const logs = useHabitStore((s) => s.logs);
  const toggleLog = useHabitStore((s) => s.toggleLog);
  const setLogValue = useHabitStore((s) => s.setLogValue);

  const weekDays = useMemo(() => getWeekDays(date), [date]);
  const today = startOfToday();

  const dailyHabits = habits.filter((h) => h.frequency === "daily");

  if (dailyHabits.length === 0) {
    return (
      <p className="px-4 py-8 text-center text-muted-foreground">
        No daily habits to show in the weekly view.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto px-4">
      <table className="w-full min-w-[600px] border-collapse">
        <thead>
          <tr>
            <th className="sticky left-0 bg-background p-2 text-left text-xs font-medium text-muted-foreground">
              Habit
            </th>
            {weekDays.map((day) => (
              <th
                key={day.toISOString()}
                className={cn(
                  "p-2 text-center text-xs font-medium",
                  isSameDay(day, today)
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                <div>{format(day, "EEE")}</div>
                <div
                  className={cn(
                    "mx-auto mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs",
                    isSameDay(day, today) && "bg-primary text-primary-foreground"
                  )}
                >
                  {format(day, "d")}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dailyHabits.map((habit) => (
            <tr key={habit.id} className="border-t">
              <td className="sticky left-0 bg-background p-2">
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: habit.color }}
                  />
                  <span className="truncate text-sm">{habit.name}</span>
                </div>
              </td>
              {weekDays.map((day) => {
                const canonicalDate = getCanonicalDate(day, habit.frequency);
                const log = logs.find(
                  (l) => l.habitId === habit.id && l.date === canonicalDate
                );
                const isCompleted = log?.completed ?? false;
                const currentValue = log?.value ?? 0;

                return (
                  <td
                    key={day.toISOString()}
                    className="p-2 text-center"
                  >
                    {habit.type === "checkbox" ? (
                      <div className="flex justify-center">
                        <Checkbox
                          checked={isCompleted}
                          onCheckedChange={() =>
                            toggleLog(habit.id, canonicalDate)
                          }
                          className="h-5 w-5"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-0.5">
                        <div className="flex items-center gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5"
                            onClick={() =>
                              setLogValue(
                                habit.id,
                                canonicalDate,
                                Math.max(0, currentValue - 1)
                              )
                            }
                            disabled={currentValue <= 0}
                          >
                            <Minus className="h-2.5 w-2.5" />
                          </Button>
                          <span
                            className={cn(
                              "text-xs tabular-nums",
                              isCompleted
                                ? "font-medium text-primary"
                                : "text-muted-foreground"
                            )}
                          >
                            {currentValue}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5"
                            onClick={() =>
                              setLogValue(
                                habit.id,
                                canonicalDate,
                                currentValue + 1
                              )
                            }
                          >
                            <Plus className="h-2.5 w-2.5" />
                          </Button>
                        </div>
                        <span className="text-[10px] text-muted-foreground">
                          /{habit.targetValue}
                        </span>
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
