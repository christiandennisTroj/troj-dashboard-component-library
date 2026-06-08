// ── Primitives / Buttons ──────────────────────────────────────────────────────
export { default as Button } from './primitives/buttons/Button'
export { default as IconButton } from './primitives/buttons/IconButton'
export type { IconButtonVariant } from './primitives/buttons/IconButton'
export { default as CancelButton } from './primitives/buttons/CancelButton'
export { default as DeleteButton } from './primitives/buttons/DeleteButton'
export { default as EditButton } from './primitives/buttons/EditButton'
export { default as CopyButton } from './primitives/buttons/CopyButton'
export { default as FullscreenButton } from './primitives/buttons/FullscreenButton'

// ── Primitives / Overlays ─────────────────────────────────────────────────────
export { default as Modal } from './primitives/overlays/Modal'
export { default as Drawer } from './primitives/overlays/Drawer'

// ── Primitives / Controls ─────────────────────────────────────────────────────
export { default as Toggle } from './primitives/controls/Toggle'
export { default as ScrollPane } from './primitives/controls/ScrollPane'

// ── Display / Badges ──────────────────────────────────────────────────────────
export { default as Chip } from './display/badges/Chip'
export { default as StatusBadge } from './display/badges/StatusBadge'

// ── Display / Cards ───────────────────────────────────────────────────────────
export { default as StatCard } from './display/cards/StatCard'

// ── Display / Tags ────────────────────────────────────────────────────────────
export { default as TagChips } from './display/tags/TagChips'

// ── Display / Avatars ─────────────────────────────────────────────────────────
export { default as UserAvatar } from './display/avatars/UserAvatar'

// ── Feedback / Skeletons ──────────────────────────────────────────────────────
export { default as LoadingGrid } from './feedback/skeletons/LoadingGrid'
export { default as LoadingTableSkeleton } from './feedback/skeletons/LoadingTableSkeleton'
export { default as LoadingDetailSkeleton } from './feedback/skeletons/LoadingDetailSkeleton'

// ── Feedback / Empty ──────────────────────────────────────────────────────────
export { default as EmptyState } from './feedback/empty/EmptyState'

// ── Inputs / Search ───────────────────────────────────────────────────────────
export { default as SearchBar } from './inputs/search/SearchBar'

// ── Inputs / Filters ─────────────────────────────────────────────────────────
export { default as FilterSelect } from './inputs/filters/FilterSelect'
export type { FilterSelectOption } from './inputs/filters/FilterSelect'
export { default as DateRangeSelect, DEFAULT_PRESETS, LAST_USED_PRESETS } from './inputs/filters/DateRangeSelect'
export type { DateRangeValue } from './inputs/filters/DateRangeSelect'
export { default as PageSizeSelector } from './inputs/filters/PageSizeSelector'

// ── Inputs / Pickers ──────────────────────────────────────────────────────────
export { default as HuePicker } from './inputs/pickers/HuePicker'

// ── Navigation ────────────────────────────────────────────────────────────────
export { default as Breadcrumb } from './navigation/Breadcrumb'
export type { BreadcrumbItem } from './navigation/Breadcrumb'

// ── Metrics / Card ────────────────────────────────────────────────────────────
export { default as MetricCard, CardWrapper, ResizeGrip } from './metrics/card/MetricCard'
export type { CardHandleProps } from './metrics/card/MetricCard'

// ── Metrics / Charts ──────────────────────────────────────────────────────────
export { default as MetricBarGroup } from './metrics/charts/MetricBarGroup'
export { default as MetricDonut } from './metrics/charts/MetricDonut'
export { default as MetricDonutPair } from './metrics/charts/MetricDonutPair'
export { default as MetricROCCurve, buildROCData } from './metrics/charts/MetricROCCurve'
export { default as MetricConfusionMatrix } from './metrics/charts/MetricConfusionMatrix'

// ── Metrics / Config ──────────────────────────────────────────────────────────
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
} from './metrics/config/metricConfig'
export type { MetricMeta, MetricTier, MetricDirection, MetricQuality } from './metrics/config/metricConfig'

export {
  getSizeConfig,
  hasMultipleSizes,
  nextSize,
  autoFit,
  ITEM_SIZES,
} from './metrics/config/metricSizes'
export type { SizeLevel, SizeConfig } from './metrics/config/metricSizes'
