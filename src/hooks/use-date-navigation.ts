"use client";

import { useState, useCallback } from "react";
import {
  addDays,
  subDays,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
  startOfToday,
} from "date-fns";

type NavigationMode = "day" | "week" | "month";

export function useDateNavigation(mode: NavigationMode = "day") {
  const [selectedDate, setSelectedDate] = useState<Date>(startOfToday());

  const goNext = useCallback(() => {
    setSelectedDate((prev) => {
      switch (mode) {
        case "day":
          return addDays(prev, 1);
        case "week":
          return addWeeks(prev, 1);
        case "month":
          return addMonths(prev, 1);
      }
    });
  }, [mode]);

  const goPrev = useCallback(() => {
    setSelectedDate((prev) => {
      switch (mode) {
        case "day":
          return subDays(prev, 1);
        case "week":
          return subWeeks(prev, 1);
        case "month":
          return subMonths(prev, 1);
      }
    });
  }, [mode]);

  const goToday = useCallback(() => {
    setSelectedDate(startOfToday());
  }, []);

  return { selectedDate, setSelectedDate, goNext, goPrev, goToday };
}
