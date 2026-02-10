# Habit Tracker

Client-side habit tracking app with daily/weekly/monthly views, streak tracking, and analytics. All data persists in browser localStorage — no backend.

## Tech Stack

- **Framework**: Next.js 16 (App Router) with React 19, TypeScript 5
- **Styling**: TailwindCSS 4 + shadcn/ui (New York style) + Radix UI primitives
- **State**: Zustand 5 with persist middleware (localStorage)
- **Forms**: React Hook Form 7 + Zod 4 (validation in habit-form uses local state, not RHF — see `src/components/habits/habit-form.tsx`)
- **Dates**: date-fns 4 — all dates stored as `"yyyy-MM-dd"` strings
- **Charts**: Recharts 2
- **IDs**: nanoid

## Project Structure

```
src/
  app/                  Pages (daily "/", weekly, monthly, analytics) + root layout
  components/
    ui/                 shadcn/ui primitives — do not hand-edit, use `npx shadcn add`
    habits/             Habit list, item row, create/edit form dialog
    analytics/          Overview stats, completion chart, per-habit stats, streaks
    calendar/           Date navigator, weekly table view, monthly grid view
    layout/             AppShell wrapper, NavBar (desktop sidebar + mobile bottom nav)
    providers/          HydrationGuard — prevents SSR mismatch with localStorage
  hooks/                useDateNavigation (day/week/month navigation state)
  lib/                  Pure utilities: date-helpers, analytics calcs, streak calcs, constants
  stores/               Zustand store (habit-store.ts) — single source of truth
  types/                TypeScript types (Habit, HabitLog, StreakInfo, etc.)
```

## Commands

```bash
npm run dev        # Dev server (port 3000)
npm run build      # Production build
npm start          # Serve production build
npm run lint       # ESLint
```

No test runner is configured.

## Key Data Types

Defined in `src/types/habit.ts`:
- **Habit**: id, name, type (`"checkbox" | "quantitative"`), frequency (`"daily" | "weekly" | "monthly"`), color, optional targetValue/unit, archivedAt (soft delete)
- **HabitLog**: id, habitId, date (canonical period start string), completed, optional value

## Critical Conventions

- **Dates**: Always normalize with `getCanonicalDate()` from `src/lib/date-helpers.ts:18` before log lookups. Daily = day, weekly = Monday, monthly = 1st.
- **Soft delete**: Habits are archived (`archivedAt` field), never removed. Filter with `!h.archivedAt`.
- **Client-only rendering**: All interactive components use `"use client"`. Only `src/app/layout.tsx` is a server component.
- **Store pattern**: Immutable updates via spread operators. Select specific slices: `useHabitStore((s) => s.actionName)`.
- **shadcn/ui components**: Add new ones via `npx shadcn add <component>`. Config in `components.json`.
- **Icons**: lucide-react, standard size `h-4 w-4`.

## Additional Documentation

Check these files for detailed guidance on specific topics:

| Topic | File |
|-------|------|
| Architectural patterns & design decisions | `.claude/docs/architectural_patterns.md` |
