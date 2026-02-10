"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useHabitStore } from "@/stores/habit-store";
import { HABIT_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Habit, HabitType, HabitFrequency } from "@/types/habit";

interface HabitFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editHabit?: Habit;
}

export function HabitForm({ open, onOpenChange, editHabit }: HabitFormProps) {
  const addHabit = useHabitStore((s) => s.addHabit);
  const updateHabit = useHabitStore((s) => s.updateHabit);

  const [name, setName] = useState(editHabit?.name ?? "");
  const [description, setDescription] = useState(
    editHabit?.description ?? ""
  );
  const [type, setType] = useState<HabitType>(editHabit?.type ?? "checkbox");
  const [frequency, setFrequency] = useState<HabitFrequency>(
    editHabit?.frequency ?? "daily"
  );
  const [targetValue, setTargetValue] = useState<string>(
    editHabit?.targetValue?.toString() ?? ""
  );
  const [unit, setUnit] = useState(editHabit?.unit ?? "");
  const [color, setColor] = useState(editHabit?.color ?? HABIT_COLORS[0]);

  // Reinitialize form when editHabit changes or dialog opens
  useEffect(() => {
    if (open) {
      setName(editHabit?.name ?? "");
      setDescription(editHabit?.description ?? "");
      setType(editHabit?.type ?? "checkbox");
      setFrequency(editHabit?.frequency ?? "daily");
      setTargetValue(editHabit?.targetValue?.toString() ?? "");
      setUnit(editHabit?.unit ?? "");
      setColor(editHabit?.color ?? HABIT_COLORS[0]);
    }
  }, [open, editHabit]);

  function resetForm() {
    setName("");
    setDescription("");
    setType("checkbox");
    setFrequency("daily");
    setTargetValue("");
    setUnit("");
    setColor(HABIT_COLORS[0]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    const habitData = {
      name: name.trim(),
      description: description.trim() || undefined,
      type,
      frequency,
      targetValue:
        type === "quantitative" && targetValue
          ? Number(targetValue)
          : undefined,
      unit: type === "quantitative" && unit.trim() ? unit.trim() : undefined,
      color,
    };

    if (editHabit) {
      updateHabit(editHabit.id, habitData);
    } else {
      addHabit(habitData);
    }

    resetForm();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editHabit ? "Edit Habit" : "New Habit"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Drink water"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Stay hydrated throughout the day"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select
                value={type}
                onValueChange={(v) => setType(v as HabitType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="checkbox">Checkbox</SelectItem>
                  <SelectItem value="quantitative">Quantitative</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Frequency</Label>
              <Select
                value={frequency}
                onValueChange={(v) => setFrequency(v as HabitFrequency)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {type === "quantitative" && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="target">Target</Label>
                <Input
                  id="target"
                  type="number"
                  min="1"
                  value={targetValue}
                  onChange={(e) => setTargetValue(e.target.value)}
                  placeholder="e.g. 8"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Input
                  id="unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="e.g. glasses"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex gap-2">
              {HABIT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    "h-7 w-7 rounded-full transition-transform",
                    color === c && "ring-2 ring-offset-2 ring-ring scale-110"
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editHabit ? "Save" : "Add Habit"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
