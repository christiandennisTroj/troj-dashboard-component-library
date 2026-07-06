// ── Primitives / Buttons ──────────────────────────────────────────────────────
export { default as Button } from './primitives/buttons/Button'
export { default as IconButton } from './primitives/buttons/IconButton'
export type { IconButtonVariant } from './primitives/buttons/IconButton'
export { default as CancelButton } from './primitives/buttons/CancelButton'
export { default as DeleteButton } from './primitives/buttons/DeleteButton'
export { default as EditButton } from './primitives/buttons/EditButton'
export { default as CopyButton } from './primitives/buttons/CopyButton'
export { default as FullscreenButton } from './primitives/buttons/FullscreenButton'
export { default as CloseAllButton } from './primitives/buttons/CloseAllButton'
export { default as RegisterAssetButton } from './primitives/buttons/RegisterAssetButton'
export { default as SyncAssetButton } from './primitives/buttons/SyncAssetButton'
export { default as ClearFiltersButton } from './primitives/buttons/ClearFiltersButton'
export { default as SlideshowButton } from './primitives/buttons/SlideshowButton'

// ── Primitives / Overlays ─────────────────────────────────────────────────────
export { default as Modal } from './primitives/overlays/Modal'
export { default as Drawer } from './primitives/overlays/Drawer'
export { default as HfMissingModal } from './primitives/overlays/HfMissingModal'
export { default as RegisterAssetModal } from './primitives/overlays/RegisterAssetModal'
export type { RegisterAssetFormData } from './primitives/overlays/RegisterAssetModal'
export { default as ConfirmModal } from './primitives/overlays/ConfirmModal'

// ── Primitives / Controls ─────────────────────────────────────────────────────
export { default as Toggle } from './primitives/controls/Toggle'
export { default as ScrollPane } from './primitives/controls/ScrollPane'

// ── Display / Badges ──────────────────────────────────────────────────────────
export { default as Chip } from './display/badges/Chip'
export { default as StatusBadge } from './display/badges/StatusBadge'
export { default as ActivityBadge } from './display/badges/ActivityBadge'
export { default as NavTag, NAV_TAG_DISABLED } from './display/badges/NavTag'
export type { NavTagVariant } from './display/badges/NavTag'
export { default as ResourcePill } from './display/badges/ResourcePill'

// ── Display / Icons ───────────────────────────────────────────────────────────
export { default as PageIcon } from './display/icons/PageIcon'

// ── Display / Cards ───────────────────────────────────────────────────────────
export { default as StatCard } from './display/cards/StatCard'

// ── Display / Tags ────────────────────────────────────────────────────────────
export { default as TagChips, TagPopover } from './display/tags/TagChips'
export type { PopoverProps } from './display/tags/TagChips'

// ── Display / Avatars ─────────────────────────────────────────────────────────
export { default as UserAvatar } from './display/avatars/UserAvatar'

// ── Display / Brand ────────────────────────────────────────────────────────────
export { default as TrojLogo } from './display/brand/TrojLogo'

// ── Display / Code ─────────────────────────────────────────────────────────────
export { default as JsonCodeBlock } from './display/code/JsonCodeBlock'

// ── Display / Tooltips ─────────────────────────────────────────────────────────
export { default as InfoTip } from './display/tooltips/InfoTip'

// ── Feedback / Skeletons ──────────────────────────────────────────────────────
export { default as LoadingGrid } from './feedback/skeletons/LoadingGrid'
export { default as LoadingTableSkeleton } from './feedback/skeletons/LoadingTableSkeleton'
export { default as LoadingDetailSkeleton } from './feedback/skeletons/LoadingDetailSkeleton'

// ── Feedback / Empty ──────────────────────────────────────────────────────────
export { default as EmptyState } from './feedback/empty/EmptyState'

// ── Feedback / Loaders ────────────────────────────────────────────────────────
export { default as PageLoader } from './feedback/PageLoader'

// ── Layout ─────────────────────────────────────────────────────────────────────
export { default as GridTable, GridRow } from './layout/GridTable'
export type { GridColumn, SortDir } from './layout/GridTable'

// ── Inputs / Search ───────────────────────────────────────────────────────────
export { default as SearchBar } from './inputs/search/SearchBar'

// ── Inputs / Filters ─────────────────────────────────────────────────────────
export { default as FilterSelect, EMPTY_FILTER, isFilterActive, matchesFilter } from './inputs/filters/FilterSelect'
export type { FilterSelectOption, FilterValue } from './inputs/filters/FilterSelect'
export { default as DateRangeSelect, DEFAULT_PRESETS, LAST_USED_PRESETS } from './inputs/filters/DateRangeSelect'
export type { DateRangeValue } from './inputs/filters/DateRangeSelect'
export { default as PageSizeSelector } from './inputs/filters/PageSizeSelector'
export { default as DetailMultiSelect } from './inputs/filters/DetailMultiSelect'

// ── Inputs / Pickers ──────────────────────────────────────────────────────────
export { default as HuePicker } from './inputs/pickers/HuePicker'

// ── Inputs / Editors ──────────────────────────────────────────────────────────
export { default as DescriptionEditor } from './inputs/editors/DescriptionEditor'
export { default as MetaEditor } from './inputs/editors/MetaEditor'
export { default as TagEditor } from './inputs/editors/TagEditor'

// ── Navigation ────────────────────────────────────────────────────────────────
export { default as Breadcrumb } from './navigation/Breadcrumb'
export type { BreadcrumbItem } from './navigation/Breadcrumb'

// ── Metrics / Card ────────────────────────────────────────────────────────────
export { default as MetricCard, CardWrapper, ResizeGrip } from './metrics/card/MetricCard'
export type { CardHandleProps } from './metrics/card/MetricCard'

// ── Metrics / Charts ──────────────────────────────────────────────────────────
export { default as MetricBarGroup } from './metrics/charts/MetricBarGroup'
export { default as MetricDonut } from './metrics/charts/MetricDonut'
export { default as MetricROCCurve, buildROCData } from './metrics/charts/MetricROCCurve'
export { default as MetricConfusionMatrix } from './metrics/charts/MetricConfusionMatrix'
export type { CmQuality } from './metrics/charts/MetricConfusionMatrix'
export { default as MetricRadar } from './metrics/charts/MetricRadar'
export { default as MCCGauge, MCCGaugeSVG, MCCMultiGaugeSVG, RING_COLORS } from './metrics/charts/MCCGauge'
export type { MCCGaugeEntry } from './metrics/charts/MCCGauge'
export { default as ChartTooltip, ChartTooltipRow } from './metrics/charts/ChartTooltip'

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
  MCC_GAUGE_KEYS,
  ROC_CURVE_KEYS,
  SERIES_COLORS,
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
