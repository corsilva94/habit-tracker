"use client";

import { useMemo } from "react";
import { OverviewStats } from "@/components/analytics/overview-stats";
import { CompletionChart } from "@/components/analytics/completion-chart";
import { HabitStatsCard } from "@/components/analytics/habit-stats-card";
import { useHabitStore } from "@/stores/habit-store";

export default function AnalyticsPage() {
  const allHabits = useHabitStore((s) => s.habits);
  const activeHabits = useMemo(() => allHabits.filter((h) => !h.archivedAt), [allHabits]);

  return (
    <div className="space-y-6 p-4">
      <h2 className="text-lg font-semibold">Analytics</h2>
      <OverviewStats />
      <CompletionChart />
      {activeHabits.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">
            Per-Habit Stats
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {activeHabits.map((habit) => (
              <HabitStatsCard key={habit.id} habit={habit} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
