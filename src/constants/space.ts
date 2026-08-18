export const SPACE_LEVEL_ENUM = {
  COMMON: 0,
  PROFESSIONAL: 1,
  FLAGSHIP: 2,
} as const

export const SPACE_LEVEL_MAP: Record<number, string> = {
  [SPACE_LEVEL_ENUM.COMMON]: '普通版',
  [SPACE_LEVEL_ENUM.PROFESSIONAL]: '专业版',
  [SPACE_LEVEL_ENUM.FLAGSHIP]: '旗舰版',
}

export const SPACE_LEVEL_OPTIONS = Object.keys(SPACE_LEVEL_MAP).map((key) => ({
  label: SPACE_LEVEL_MAP[Number(key)],
  value: Number(key),
}))
