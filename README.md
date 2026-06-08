# @trojaisec/ui

TrojAI shared component library. React + TypeScript + Tailwind v4.

## Install

```bash
npm install @trojaisec/ui
# peer deps used by metric components (skip if you don't use them)
npm install framer-motion recharts @dnd-kit/core
```

## Setup

Import the token CSS **before** `@import "tailwindcss"` in your app's main CSS file:

```css
@import "@trojaisec/ui/tokens.css";
@import "tailwindcss";
```

This registers all semantic utility classes (`bg-surface`, `text-content`, `text-status-success`, etc.) and both light/dark themes. Dark mode activates via the `.dark` class on `<html>`.

## Usage

```tsx
import { Button, StatusBadge, EmptyState } from '@trojaisec/ui'

<Button variant="primary">Save</Button>
<StatusBadge status="completed" />
<EmptyState label="No results found" />
```

## Components

| Folder | Components |
|---|---|
| `primitives` | `Button`, `IconButton`, `CancelButton`, `DeleteButton`, `EditButton`, `CopyButton`, `FullscreenButton`, `Modal`, `Drawer`, `ScrollPane`, `Toggle` |
| `display` | `Chip`, `StatusBadge`, `UserAvatar`, `StatCard`, `TagChips` |
| `feedback` | `EmptyState`, `LoadingGrid`, `LoadingTableSkeleton`, `LoadingDetailSkeleton` |
| `inputs` | `SearchBar`, `FilterSelect`, `DateRangeSelect`, `PageSizeSelector`, `HuePicker` |
| `navigation` | `Breadcrumb` |
| `metrics` | `MetricCard`, `MetricBarGroup`, `MetricDonut`, `MetricDonutPair`, `MetricROCCurve`, `MetricConfusionMatrix` |

Metric utilities also exported: `getMetricMeta`, `getMetricQuality`, `QUALITY_TOKENS`, `sortMetricKeys`, `autoFit`, `buildROCData`, `SizeLevel`, etc.

## Storybook

```bash
npm run storybook
```

## Syncing with the dashboard

When `troj-hf-dashboard` merges a PR that touches `frontend/src/components/ui/` or `frontend/src/config/metric*`:

1. Check which files changed: `git diff <old-sha> HEAD --name-only -- frontend/src/components/ui/ frontend/src/config/`
2. Copy changes into the matching folder in `trojaisec-ui/src/`
3. Fix import paths (`@/config/...` → `./` or `../metrics/`)
4. `npm run build` — verify clean
5. Bump version in `package.json`, commit, push
