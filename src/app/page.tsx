"use client";

import { useSearchParams } from "next/navigation";
import { parseISO } from "date-fns";
import { DateNavigator } from "@/components/calendar/date-navigator";
import { HabitList } from "@/components/habits/habit-list";
import { useDateNavigation } from "@/hooks/use-date-navigation";
import { useEffect } from "react";

export default function DailyPage() {
  const searchParams = useSearchParams();
  const dateParam = searchParams.get("date");
  const { selectedDate, setSelectedDate, goNext, goPrev, goToday } =
    useDateNavigation("day");

  useEffect(() => {
    if (dateParam) {
      try {
        setSelectedDate(parseISO(dateParam));
      } catch {
        // ignore invalid dates
      }
    }
  }, [dateParam, setSelectedDate]);

  return (
    <div>
      <DateNavigator
        date={selectedDate}
        onPrev={goPrev}
        onNext={goNext}
        onToday={goToday}
        mode="day"
      />
      <HabitList date={selectedDate} />
    </div>
  );
}
