# Architectural Patterns

## State Management: Zustand Centralized Store

All application state lives in a single Zustand store with localStorage persistence.

- **Store definition**: `src/stores/habit-store.ts:7-21` (interface), `src/stores/habit-store.ts:23-125` (implementation)
- **Pattern**: Actions and state co-located in one `create()` call with `persist` middleware
- **Immutable updates**: All mutations use spread operators to create new arrays/objects — never mutate in place
  - Example: `src/stores/habit-store.ts:35` (addHabit spreads into new array)
  - Example: `src/stores/habit-store.ts:39-44` (updateHabit maps to new array)
- **Selector subscriptions**: Components select only the slices they need via inline selectors
  - Example: `src/components/habits/habit-form.tsx:33-34` (`useHabitStore((s) => s.addHabit)`)
- **Storage key**: `"habit-tracker-storage"` with `version: 1` — see `src/stores/habit-store.ts:121-123`

When adding new state or actions, follow this pattern: define the action in the `HabitStore` interface, implement it inside the `persist(...)` callback using immutable updates.

## Soft Delete (Archival)

Habits are never permanently removed. `deleteHabit` sets an `archivedAt` timestamp instead.

- **Implementation**: `src/stores/habit-store.ts:46-54`
- **Type field**: `archivedAt?: string` in `src/types/habit.ts:14`
- **Filtering**: Active habits are filtered with `!h.archivedAt` throughout the codebase
  - Example: `src/lib/analytics.ts:23-25`

All new features involving habit queries must filter out archived habits.

## Canonical Date / Period Normalization

Dates are normalized to "period start" strings based on habit frequency (daily/weekly/monthly). This ensures logs are grouped consistently regardless of when the user interacts.

- **Core function**: `getCanonicalDate()` at `src/lib/date-helpers.ts:18-30`
  - Daily → the day itself, Weekly → Monday of that week, Monthly → 1st of that month
- **Date format**: Always `"yyyy-MM-dd"` strings, never raw `Date` objects in state
- **Usage in store**: `src/stores/habit-store.ts:56-75` (toggleLog uses date strings as keys)
- **Usage in streaks**: `src/lib/streak.ts:42` (streak cursor starts from canonical date)

When writing features that interact with logs, always use `getCanonicalDate()` to normalize dates before lookups.

## Component Organization: Feature Directories

Components are grouped by feature domain, not technical role:

```
src/components/
  habits/       — Habit CRUD (list, item, form)
  analytics/    — Stats & charts (overview, completion chart, streaks)
  calendar/     — Date views (navigator, weekly grid, monthly grid)
  layout/       — App shell & navigation
  providers/    — Context wrappers (hydration guard)
  ui/           — shadcn/ui primitives (button, dialog, card, etc.)
```

New features should get their own directory under `src/components/`. Shared primitives go in `ui/`.

## Client-Side Rendering with Hydration Guard

The app is entirely client-rendered. A `HydrationGuard` wrapper prevents SSR/hydration mismatches caused by localStorage-dependent state.

- **Guard component**: `src/components/providers/hydration-guard.tsx:5-21`
- **Mounted in layout**: `src/app/layout.tsx:34` — wraps the entire `AppShell`
- **Pattern**: Shows a spinner until `useEffect` fires (confirming client mount), then renders children

All pages use `"use client"` directives. The only server component is the root layout (`src/app/layout.tsx`).

## Dialog / Modal Management

Dialogs use controlled open state owned by the parent component, with form reset on close.

- **Pattern**: Parent holds `useState<boolean>` for open and optionally a `useState<Habit | undefined>` for edit mode
- **Example**: `src/components/habits/habit-form.tsx:26-30` (props: `open`, `onOpenChange`, `editHabit?`)
- **Form reset**: `src/components/habits/habit-form.tsx:51-61` (useEffect reinitializes state when dialog opens)
- **Submit flow**: validate → call store action → `resetForm()` → `onOpenChange(false)`

Follow this pattern for new dialogs: parent controls visibility, child resets its own form state via `useEffect` on `open`.

## Memoized Derived Computations

Expensive calculations (streaks, chart data, completion rates) are wrapped in `useMemo` keyed on store state.

- **Streak memoization**: `src/components/analytics/habit-stats-card.tsx` — memoizes `calculateStreak()` per habit
- **Chart data**: `src/components/analytics/completion-chart.tsx` — memoizes `generateChartData()`
- **Calculation utilities live in `src/lib/`**: `analytics.ts` and `streak.ts` are pure functions, components memoize calls to them

New analytics or derived data should follow this pattern: pure function in `src/lib/`, memoized call in the component.

## Date Navigation Hook

A reusable hook encapsulates date picker state with prev/next/today navigation.

- **Hook**: `src/hooks/use-date-navigation.ts:16-50`
- **Modes**: `"day" | "week" | "month"` — each mode advances by the correct interval
- **Used by**: Daily, Weekly, and Monthly page components
- **UI**: `src/components/calendar/date-navigator.tsx` renders prev/next/today buttons consuming this hook's return values

## Responsive Layout: Desktop Sidebar + Mobile Bottom Nav

Navigation adapts between desktop sidebar and mobile bottom bar using Tailwind breakpoints.

- **Implementation**: `src/components/layout/nav-bar.tsx:23-77`
- **Desktop**: `hidden md:flex` sidebar with text labels
- **Mobile**: `fixed bottom-0 md:hidden` bottom bar with icons + small labels
- **Nav items**: Defined as a static array at `src/components/layout/nav-bar.tsx:13-18`

## ID Generation

All entities use `nanoid()` for unique IDs — see `src/stores/habit-store.ts:3` (import) and usages at lines 32, 72, 99.

Never use sequential IDs or UUIDs. Use `nanoid()` from the existing import.
