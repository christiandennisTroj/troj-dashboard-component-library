export type SizeLevel = 'lg' | 'md' | 'tall' | 'sm'

export interface SizeConfig {
  colSpan: number
  rowSpan: number
}

const SIZE_ORDER: SizeLevel[] = ['lg', 'md', 'tall', 'sm']

export const ITEM_SIZES: Record<string, Record<SizeLevel, SizeConfig>> = {
  'bar-group':        { lg: { colSpan: 3, rowSpan: 2 }, md: { colSpan: 2, rowSpan: 1 }, tall: { colSpan: 1, rowSpan: 2 }, sm: { colSpan: 1, rowSpan: 1 } },
  'roc-curve':        { lg: { colSpan: 3, rowSpan: 3 }, md: { colSpan: 2, rowSpan: 2 }, tall: { colSpan: 1, rowSpan: 1 }, sm: { colSpan: 1, rowSpan: 1 } },
  'confusion-matrix': { lg: { colSpan: 3, rowSpan: 2 }, md: { colSpan: 2, rowSpan: 1 }, tall: { colSpan: 1, rowSpan: 1 }, sm: { colSpan: 1, rowSpan: 1 } },
  'donut':            { lg: { colSpan: 3, rowSpan: 3 }, md: { colSpan: 2, rowSpan: 2 }, tall: { colSpan: 1, rowSpan: 1 }, sm: { colSpan: 1, rowSpan: 1 } },
  'mcc-gauge':        { lg: { colSpan: 3, rowSpan: 3 }, md: { colSpan: 2, rowSpan: 2 }, tall: { colSpan: 1, rowSpan: 1 }, sm: { colSpan: 1, rowSpan: 1 } },
  'donut-pair':       { lg: { colSpan: 3, rowSpan: 3 }, md: { colSpan: 1, rowSpan: 2 }, tall: { colSpan: 1, rowSpan: 1 }, sm: { colSpan: 1, rowSpan: 1 } },
  'radar':            { lg: { colSpan: 3, rowSpan: 3 }, md: { colSpan: 2, rowSpan: 2 }, tall: { colSpan: 1, rowSpan: 1 }, sm: { colSpan: 1, rowSpan: 1 } },
  'default':          { lg: { colSpan: 1, rowSpan: 1 }, md: { colSpan: 1, rowSpan: 1 }, tall: { colSpan: 1, rowSpan: 1 }, sm: { colSpan: 1, rowSpan: 1 } },
}

export function getSizeConfig(type: string, level: SizeLevel): SizeConfig {
  return ITEM_SIZES[type]?.[level] ?? { colSpan: 1, rowSpan: 1 }
}

export function hasMultipleSizes(type: string): boolean {
  const configs = Object.values(ITEM_SIZES[type] ?? {})
  if (configs.length === 0) return false
  return configs.some(c => c.colSpan !== configs[0].colSpan || c.rowSpan !== configs[0].rowSpan)
}

export function nextSize(current: SizeLevel): SizeLevel {
  return SIZE_ORDER[(SIZE_ORDER.indexOf(current) + 1) % SIZE_ORDER.length]
}

export function getAvailableRows(): number {
  return 20
}

const SHRINK_PRIORITY = ['roc-curve', 'donut-pair', 'bar-group', 'confusion-matrix', 'donut', 'mcc-gauge']

export function autoFit(
  order: string[],
  types: Record<string, string>,
  currentSizes: Record<string, SizeLevel>,
  cols = 3,
  rowHeight = 300,
  gap = 12,
  shrinkOnly = false,
  pinnedId?: string,
): Record<string, SizeLevel> {
  const availableRows  = getAvailableRows()
  const availableCells = cols * availableRows
  const sizes          = { ...currentSizes }

  const totalCells = () =>
    order.reduce((sum, id) => {
      const cfg = getSizeConfig(types[id] ?? 'default', sizes[id] ?? 'lg')
      return sum + cfg.colSpan * cfg.rowSpan
    }, 0)

  function shrinkOne(skipPinned: boolean): boolean {
    for (const targetType of SHRINK_PRIORITY) {
      for (const id of order) {
        if (skipPinned && id === pinnedId) continue
        if (types[id] !== targetType) continue
        const idx = SIZE_ORDER.indexOf(sizes[id] ?? 'lg')
        if (idx < SIZE_ORDER.length - 1) {
          sizes[id] = SIZE_ORDER[idx + 1]
          return true
        }
      }
    }
    return false
  }

  let safety = 0
  while (totalCells() > availableCells && safety++ < 30) {
    if (!shrinkOne(true) && !shrinkOne(false)) break
  }

  if (shrinkOnly) return sizes

  let grew = true
  while (grew) {
    grew = false
    for (const targetType of [...SHRINK_PRIORITY].reverse()) {
      for (const id of order) {
        if (types[id] !== targetType) continue
        const idx = SIZE_ORDER.indexOf(sizes[id] ?? 'lg')
        if (idx === 0) continue
        const bigger    = SIZE_ORDER[idx - 1]
        const biggerCfg = getSizeConfig(targetType, bigger)
        const currCfg   = getSizeConfig(targetType, sizes[id])
        const delta = biggerCfg.colSpan * biggerCfg.rowSpan - currCfg.colSpan * currCfg.rowSpan
        if (totalCells() + delta <= availableCells) {
          sizes[id] = bigger
          grew = true
        }
      }
    }
  }

  return sizes
}
