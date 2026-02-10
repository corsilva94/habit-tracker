"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useHabitStore } from "@/stores/habit-store";
import { overallCompletionRate } from "@/lib/analytics";
import { Target, CheckCircle, TrendingUp } from "lucide-react";

export function OverviewStats() {
  const habits = useHabitStore((s) => s.habits);
  const logs = useHabitStore((s) => s.logs);
  const activeHabits = useMemo(() => habits.filter((h) => !h.archivedAt), [habits]);

  const rate7d = useMemo(
    () => overallCompletionRate(habits, logs, 7),
    [habits, logs]
  );
  const rate30d = useMemo(
    () => overallCompletionRate(habits, logs, 30),
    [habits, logs]
  );

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Active Habits</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{activeHabits.length}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">
            7-Day Completion
          </CardTitle>
          <CheckCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{rate7d}%</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">
            30-Day Completion
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{rate30d}%</div>
        </CardContent>
      </Card>
    </div>
  );
}
