"use client";

import { DateNavigator } from "@/components/calendar/date-navigator";
import { MonthlyView } from "@/components/calendar/monthly-view";
import { HabitList } from "@/components/habits/habit-list";
import { useDateNavigation } from "@/hooks/use-date-navigation";

export default function MonthlyPage() {
  const { selectedDate, goNext, goPrev, goToday } = useDateNavigation("month");

  return (
    <div>
      <DateNavigator
        date={selectedDate}
        onPrev={goPrev}
        onNext={goNext}
        onToday={goToday}
        mode="month"
      />
      <MonthlyView date={selectedDate} />
      <div className="mt-4">
        <h3 className="px-4 pb-2 text-sm font-medium text-muted-foreground">
          Monthly Habits
        </h3>
        <HabitList date={selectedDate} filterFrequency="monthly" />
      </div>
    </div>
  );
}
