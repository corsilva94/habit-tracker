"use client";

import { useState, useMemo } from "react";
import { useHabitStore } from "@/stores/habit-store";
import { HabitItem } from "./habit-item";
import { HabitForm } from "./habit-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { getCanonicalDate } from "@/lib/date-helpers";
import type { Habit, HabitFrequency } from "@/types/habit";

interface HabitListProps {
  date: Date;
  filterFrequency?: HabitFrequency;
}

export function HabitList({ date, filterFrequency }: HabitListProps) {
  const allHabits = useHabitStore((s) => s.habits);
  const habits = useMemo(() => allHabits.filter((h) => !h.archivedAt), [allHabits]);
  const logs = useHabitStore((s) => s.logs);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);

  const [formOpen, setFormOpen] = useState(false);
  const [editHabit, setEditHabit] = useState<Habit | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<Habit | null>(null);

  const filteredHabits = filterFrequency
    ? habits.filter((h) => h.frequency === filterFrequency)
    : habits;

  function handleEdit(habit: Habit) {
    setEditHabit(habit);
    setFormOpen(true);
  }

  function handleFormClose(open: boolean) {
    setFormOpen(open);
    if (!open) setEditHabit(undefined);
  }

  function confirmDelete() {
    if (deleteTarget) {
      deleteHabit(deleteTarget.id);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-2 px-4">
      {filteredHabits.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">
          No habits yet. Add one to get started!
        </p>
      ) : (
        filteredHabits.map((habit) => {
          const canonicalDate = getCanonicalDate(date, habit.frequency);
          const log = logs.find(
            (l) => l.habitId === habit.id && l.date === canonicalDate
          );
          return (
            <HabitItem
              key={habit.id}
              habit={habit}
              log={log}
              date={canonicalDate}
              onEdit={handleEdit}
              onDelete={setDeleteTarget}
            />
          );
        })
      )}

      <Button
        onClick={() => setFormOpen(true)}
        className="w-full"
        variant="outline"
      >
        <Plus className="mr-2 h-4 w-4" />
        Add Habit
      </Button>

      <HabitForm
        open={formOpen}
        onOpenChange={handleFormClose}
        editHabit={editHabit}
      />

      {/* Delete confirmation */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Habit</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{deleteTarget?.name}&quot;?
              Historical data will be preserved.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
