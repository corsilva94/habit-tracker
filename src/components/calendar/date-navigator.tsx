"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, isToday } from "date-fns";

interface DateNavigatorProps {
  date: Date;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  mode?: "day" | "week" | "month";
}

export function DateNavigator({
  date,
  onPrev,
  onNext,
  onToday,
  mode = "day",
}: DateNavigatorProps) {
  const label = (() => {
    switch (mode) {
      case "day":
        return format(date, "EEEE, MMMM d, yyyy");
      case "week":
        return `Week of ${format(date, "MMM d, yyyy")}`;
      case "month":
        return format(date, "MMMM yyyy");
    }
  })();

  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" onClick={onPrev}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={onNext}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        {!isToday(date) && (
          <Button variant="ghost" size="sm" onClick={onToday}>
            Today
          </Button>
        )}
      </div>
      <h2 className="text-sm font-medium md:text-base">{label}</h2>
    </div>
  );
}
