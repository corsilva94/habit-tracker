"use client";

import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useHabitStore } from "@/stores/habit-store";
import { generateChartData } from "@/lib/analytics";
import { format, parseISO } from "date-fns";

export function CompletionChart() {
  const habits = useHabitStore((s) => s.habits);
  const logs = useHabitStore((s) => s.logs);
  const [range, setRange] = useState<"7" | "30" | "90">("30");

  const chartData = useMemo(
    () => generateChartData(habits, logs, Number(range)),
    [habits, logs, range]
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium">
          Completion Over Time
        </CardTitle>
        <Tabs value={range} onValueChange={(v) => setRange(v as "7" | "30" | "90")}>
          <TabsList className="h-8">
            <TabsTrigger value="7" className="text-xs px-2">
              7d
            </TabsTrigger>
            <TabsTrigger value="30" className="text-xs px-2">
              30d
            </TabsTrigger>
            <TabsTrigger value="90" className="text-xs px-2">
              90d
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No data yet. Start tracking habits to see your progress!
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                className="stroke-border"
              />
              <XAxis
                dataKey="date"
                tickFormatter={(val) => format(parseISO(val), "MMM d")}
                className="text-xs"
                tick={{ fontSize: 11 }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(val) => `${val}%`}
                className="text-xs"
                tick={{ fontSize: 11 }}
                width={40}
              />
              <Tooltip
                labelFormatter={(val) =>
                  format(parseISO(val as string), "MMM d, yyyy")
                }
                formatter={(value: number) => [`${value}%`, "Completion"]}
              />
              <Line
                type="monotone"
                dataKey="completionRate"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
