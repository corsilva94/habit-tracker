"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StreakDisplay } from "./streak-display";
import { useHabitStore } from "@/stores/habit-store";
import { calculateStreak } from "@/lib/streak";
import { habitCompletionRate } from "@/lib/analytics";
import { FREQUENCY_LABELS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import type { Habit } from "@/types/habit";

interface HabitStatsCardProps {
  habit: Habit;
}

export function HabitStatsCard({ habit }: HabitStatsCardProps) {
  const logs = useHabitStore((s) => s.logs);

  const streak = useMemo(
    () => calculateStreak(logs, habit),
    [logs, habit]
  );

  const rate30d = useMemo(
    () => habitCompletionRate(habit.id, logs, 30),
    [habit.id, logs]
  );

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: habit.color }}
            />
            <CardTitle className="text-sm font-medium">
              {habit.name}
            </CardTitle>
          </div>
          <Badge variant="secondary" className="text-[10px]">
            {FREQUENCY_LABELS[habit.frequency]}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">30-day completion</span>
            <span className="font-medium">{rate30d}%</span>
          </div>
          <Progress value={rate30d} className="h-2" />
        </div>
        <StreakDisplay
          currentStreak={streak.currentStreak}
          longestStreak={streak.longestStreak}
        />
      </CardContent>
    </Card>
  );
}
