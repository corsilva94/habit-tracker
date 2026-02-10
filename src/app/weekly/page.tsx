"use client";

import { DateNavigator } from "@/components/calendar/date-navigator";
import { WeeklyView } from "@/components/calendar/weekly-view";
import { HabitList } from "@/components/habits/habit-list";
import { useDateNavigation } from "@/hooks/use-date-navigation";

export default function WeeklyPage() {
  const { selectedDate, goNext, goPrev, goToday } = useDateNavigation("week");

  return (
    <div>
      <DateNavigator
        date={selectedDate}
        onPrev={goPrev}
        onNext={goNext}
        onToday={goToday}
        mode="week"
      />
      <WeeklyView date={selectedDate} />
      <div className="mt-4">
        <h3 className="px-4 pb-2 text-sm font-medium text-muted-foreground">
          Weekly Habits
        </h3>
        <HabitList date={selectedDate} filterFrequency="weekly" />
      </div>
    </div>
  );
}
