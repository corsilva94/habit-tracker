"use client";

import { useMemo } from "react";
import { format, isSameDay, isSameMonth, startOfToday } from "date-fns";
import { useHabitStore } from "@/stores/habit-store";
import { getMonthGrid, getCanonicalDate } from "@/lib/date-helpers";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface MonthlyViewProps {
  date: Date;
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function MonthlyView({ date }: MonthlyViewProps) {
  const allHabits = useHabitStore((s) => s.habits);
  const habits = useMemo(() => allHabits.filter((h) => !h.archivedAt), [allHabits]);
  const logs = useHabitStore((s) => s.logs);
  const router = useRouter();

  const today = startOfToday();
  const weeks = useMemo(
    () => getMonthGrid(date.getFullYear(), date.getMonth()),
    [date]
  );

  const dailyHabits = habits.filter((h) => h.frequency === "daily");

  function handleDayClick(day: Date) {
    const dateStr = format(day, "yyyy-MM-dd");
    router.push(`/?date=${dateStr}`);
  }

  return (
    <div className="px-4">
      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 md:gap-2">
        {DAY_LABELS.map((label) => (
          <div
            key={label}
            className="p-1 text-center text-xs font-medium text-muted-foreground"
          >
            {label}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      {weeks.map((week, weekIdx) => (
        <div key={weekIdx} className="grid grid-cols-7 gap-1 md:gap-2">
          {week.map((day) => {
            const isCurrentMonth = isSameMonth(day, date);
            const isToday = isSameDay(day, today);

            // Get completion status for each habit on this day
            const habitStatuses = dailyHabits.map((habit) => {
              const canonicalDate = getCanonicalDate(day, habit.frequency);
              const log = logs.find(
                (l) => l.habitId === habit.id && l.date === canonicalDate
              );
              return {
                color: habit.color,
                completed: log?.completed ?? false,
              };
            });

            return (
              <button
                key={day.toISOString()}
                onClick={() => handleDayClick(day)}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-md p-1.5 text-sm transition-colors hover:bg-accent",
                  !isCurrentMonth && "opacity-30",
                  isToday && "ring-1 ring-primary"
                )}
              >
                <span
                  className={cn(
                    "text-xs",
                    isToday && "font-bold text-primary"
                  )}
                >
                  {format(day, "d")}
                </span>

                {/* Completion dots */}
                {habitStatuses.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-0.5">
                    {habitStatuses.slice(0, 5).map((status, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          status.completed ? "" : "opacity-25"
                        )}
                        style={{ backgroundColor: status.color }}
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
