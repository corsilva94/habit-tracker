"use client";

import { Badge } from "@/components/ui/badge";
import { Flame, Trophy } from "lucide-react";

interface StreakDisplayProps {
  currentStreak: number;
  longestStreak: number;
}

export function StreakDisplay({
  currentStreak,
  longestStreak,
}: StreakDisplayProps) {
  return (
    <div className="flex items-center gap-2">
      <Badge variant="secondary" className="gap-1">
        <Flame className="h-3 w-3 text-orange-500" />
        {currentStreak}
      </Badge>
      <Badge variant="outline" className="gap-1">
        <Trophy className="h-3 w-3 text-yellow-500" />
        {longestStreak}
      </Badge>
    </div>
  );
}
