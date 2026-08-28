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

export const SPACE_TYPE_ENUM = {
  PRIVATE: 0,
  TEAM: 1,
} as const

export const SPACE_TYPE_MAP: Record<number, string> = {
  [SPACE_TYPE_ENUM.PRIVATE]: '私有空间',
  [SPACE_TYPE_ENUM.TEAM]: '团队空间',
}

export const SPACE_TYPE_OPTIONS = Object.keys(SPACE_TYPE_MAP).map((key) => ({
  label: SPACE_TYPE_MAP[Number(key)],
  value: Number(key),
}))

export const SPACE_ROLE_ENUM = {
  VIEWER: 'viewer',
  EDITOR: 'editor',
  ADMIN: 'admin',
} as const

export const SPACE_ROLE_MAP: Record<string, string> = {
  viewer: '浏览者',
  editor: '编辑者',
  admin: '管理员',
}

export const SPACE_ROLE_OPTIONS = Object.keys(SPACE_ROLE_MAP).map((key) => ({
  label: SPACE_ROLE_MAP[key],
  value: key,
}))

export const SPACE_PERMISSION_ENUM = {
  SPACE_USER_MANAGE: 'spaceUser:manage',
  PICTURE_VIEW: 'picture:view',
  PICTURE_UPLOAD: 'picture:upload',
  PICTURE_EDIT: 'picture:edit',
  PICTURE_DELETE: 'picture:delete',
} as const
