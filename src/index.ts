// ── Primitives ────────────────────────────────────────────────────────────────
export { default as Button } from './primitives/Button'
export { default as IconButton } from './primitives/IconButton'
export type { IconButtonVariant } from './primitives/IconButton'
export { default as CancelButton } from './primitives/CancelButton'
export { default as DeleteButton } from './primitives/DeleteButton'
export { default as EditButton } from './primitives/EditButton'
export { default as CopyButton } from './primitives/CopyButton'
export { default as FullscreenButton } from './primitives/FullscreenButton'
export { default as Modal } from './primitives/Modal'
export { default as Drawer } from './primitives/Drawer'
export { default as ScrollPane } from './primitives/ScrollPane'
export { default as Toggle } from './primitives/Toggle'

// ── Display ───────────────────────────────────────────────────────────────────
export { default as Chip } from './display/Chip'
export { default as StatusBadge } from './display/StatusBadge'
export { default as UserAvatar } from './display/UserAvatar'
export { default as StatCard } from './display/StatCard'
export { default as TagChips } from './display/TagChips'

// ── Feedback ──────────────────────────────────────────────────────────────────
export { default as EmptyState } from './feedback/EmptyState'
export { default as LoadingGrid } from './feedback/LoadingGrid'
export { default as LoadingTableSkeleton } from './feedback/LoadingTableSkeleton'
export { default as LoadingDetailSkeleton } from './feedback/LoadingDetailSkeleton'

// ── Inputs ────────────────────────────────────────────────────────────────────
export { default as SearchBar } from './inputs/SearchBar'
export { default as FilterSelect } from './inputs/FilterSelect'
export type { FilterSelectOption } from './inputs/FilterSelect'
export { default as DateRangeSelect, DEFAULT_PRESETS, LAST_USED_PRESETS } from './inputs/DateRangeSelect'
export type { DateRangeValue } from './inputs/DateRangeSelect'
export { default as PageSizeSelector } from './inputs/PageSizeSelector'
export { default as HuePicker } from './inputs/HuePicker'

// ── Navigation ────────────────────────────────────────────────────────────────
export { default as Breadcrumb } from './navigation/Breadcrumb'
export type { BreadcrumbItem } from './navigation/Breadcrumb'

// ── Metrics ───────────────────────────────────────────────────────────────────
export { default as MetricCard, CardWrapper, ResizeGrip } from './metrics/MetricCard'
export type { CardHandleProps } from './metrics/MetricCard'
export { default as MetricBarGroup } from './metrics/MetricBarGroup'
export { default as MetricDonut } from './metrics/MetricDonut'
export { default as MetricDonutPair } from './metrics/MetricDonutPair'
export { default as MetricROCCurve, buildROCData } from './metrics/MetricROCCurve'
export { default as MetricConfusionMatrix } from './metrics/MetricConfusionMatrix'

export {
  getMetricMeta,
  getMetricQuality,
  getMetricQualityScore,
  sortMetricKeys,
  QUALITY_TOKENS,
  BAR_GROUP_KEYS,
  CONFUSION_MATRIX_KEYS,
  DONUT_KEYS,
  ROC_CURVE_KEYS,
} from './metrics/metricConfig'
export type { MetricMeta, MetricTier, MetricDirection, MetricQuality } from './metrics/metricConfig'

export {
  getSizeConfig,
  hasMultipleSizes,
  nextSize,
  autoFit,
  ITEM_SIZES,
} from './metrics/metricSizes'
export type { SizeLevel, SizeConfig } from './metrics/metricSizes'
