"use client";

import { useState, useMemo } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useHabitStore } from "@/stores/habit-store";
import { FREQUENCY_LABELS } from "@/lib/constants";
import { calculateStreak } from "@/lib/streak";
import { StreakDisplay } from "@/components/analytics/streak-display";
import { Minus, Plus, Pencil, Trash2 } from "lucide-react";
import type { Habit, HabitLog } from "@/types/habit";

interface HabitItemProps {
  habit: Habit;
  log?: HabitLog;
  date: string;
  onEdit: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
}

export function HabitItem({
  habit,
  log,
  date,
  onEdit,
  onDelete,
}: HabitItemProps) {
  const toggleLog = useHabitStore((s) => s.toggleLog);
  const setLogValue = useHabitStore((s) => s.setLogValue);
  const allLogs = useHabitStore((s) => s.logs);
  const [showActions, setShowActions] = useState(false);

  const streak = useMemo(
    () => calculateStreak(allLogs, habit),
    [allLogs, habit]
  );

  const currentValue = log?.value ?? 0;
  const isCompleted = log?.completed ?? false;
  const progress = habit.targetValue
    ? Math.min((currentValue / habit.targetValue) * 100, 100)
    : 0;

  return (
    <div
      className="group flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent/50"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Color indicator */}
      <div
        className="h-8 w-1 shrink-0 rounded-full"
        style={{ backgroundColor: habit.color }}
      />

      {/* Checkbox habits */}
      {habit.type === "checkbox" && (
        <Checkbox
          checked={isCompleted}
          onCheckedChange={() => toggleLog(habit.id, date)}
          className="h-5 w-5"
        />
      )}

      {/* Habit info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={
              isCompleted
                ? "text-sm font-medium line-through text-muted-foreground"
                : "text-sm font-medium"
            }
          >
            {habit.name}
          </span>
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
            {FREQUENCY_LABELS[habit.frequency]}
          </Badge>
          {(streak.currentStreak > 0 || streak.longestStreak > 0) && (
            <StreakDisplay
              currentStreak={streak.currentStreak}
              longestStreak={streak.longestStreak}
            />
          )}
        </div>

        {/* Quantitative progress */}
        {habit.type === "quantitative" && (
          <div className="mt-1.5 flex items-center gap-2">
            <Progress value={progress} className="h-2 flex-1" />
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {currentValue}/{habit.targetValue}
              {habit.unit ? ` ${habit.unit}` : ""}
            </span>
          </div>
        )}
      </div>

      {/* Quantitative +/- buttons */}
      {habit.type === "quantitative" && (
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() =>
              setLogValue(habit.id, date, Math.max(0, currentValue - 1))
            }
            disabled={currentValue <= 0}
          >
            <Minus className="h-3 w-3" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() => setLogValue(habit.id, date, currentValue + 1)}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      )}

      {/* Edit/Delete actions */}
      <div
        className={`flex items-center gap-1 transition-opacity ${
          showActions ? "opacity-100" : "opacity-0"
        } md:opacity-0 md:group-hover:opacity-100`}
      >
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => onEdit(habit)}
        >
          <Pencil className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive hover:text-destructive"
          onClick={() => onDelete(habit)}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}
