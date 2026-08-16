declare namespace API {
  type BaseResponseBoolean = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: boolean
    /** 提示信息 */
    message?: string
  }

  type BaseResponseInteger = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: number
    /** 提示信息 */
    message?: string
  }

  type BaseResponseLoginUserVO = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: LoginUserVO
    /** 提示信息 */
    message?: string
  }

  type BaseResponseLong = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: number
    /** 提示信息 */
    message?: string
  }

  type BaseResponsePagePicture = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: PagePicture
    /** 提示信息 */
    message?: string
  }

  type BaseResponsePagePictureVO = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: PagePictureVO
    /** 提示信息 */
    message?: string
  }

  type BaseResponsePageUserVO = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: PageUserVO
    /** 提示信息 */
    message?: string
  }

  type BaseResponsePicture = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: Picture
    /** 提示信息 */
    message?: string
  }

  type BaseResponsePictureTagCategory = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: PictureTagCategory
    /** 提示信息 */
    message?: string
  }

  type BaseResponsePictureVO = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: PictureVO
    /** 提示信息 */
    message?: string
  }

  type BaseResponseString = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: string
    /** 提示信息 */
    message?: string
  }

  type BaseResponseUser = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: User
    /** 提示信息 */
    message?: string
  }

  type BaseResponseUserVO = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: UserVO
    /** 提示信息 */
    message?: string
  }

  type DeleteRequest = {
    /** 要删除的数据 id */
    id: number
  }

  type getPictureByIdParams = {
    id: number
  }

  type getPictureVOByIdParams = {
    id: number
  }

  type getUserByIdParams = {
    id: number
  }

  type getUserVOByIdParams = {
    id: number
  }

  type LoginUserVO = {
    /** 用户 id */
    id?: number
    /** 用户账号 */
    userAccount?: string
    /** 用户昵称 */
    userName?: string
    /** 用户头像 URL */
    userAvatar?: string
    /** 用户简介 */
    userProfile?: string
    /** 用户角色 */
    userRole?: string
    /** 创建时间 */
    createTime?: string
    /** 更新时间 */
    updateTime?: string
  }

  type OrderItem = {
    column?: string
    asc?: boolean
  }

  type PagePicture = {
    records?: Picture[]
    total?: number
    size?: number
    current?: number
    orders?: OrderItem[]
    optimizeCountSql?: any
    searchCount?: any
    optimizeJoinOfCountSql?: boolean
    maxLimit?: number
    countId?: string
    pages?: number
  }

  type PagePictureVO = {
    records?: PictureVO[]
    total?: number
    size?: number
    current?: number
    orders?: OrderItem[]
    optimizeCountSql?: any
    searchCount?: any
    optimizeJoinOfCountSql?: boolean
    maxLimit?: number
    countId?: string
    pages?: number
  }

  type PageUserVO = {
    records?: UserVO[]
    total?: number
    size?: number
    current?: number
    orders?: OrderItem[]
    optimizeCountSql?: any
    searchCount?: any
    optimizeJoinOfCountSql?: boolean
    maxLimit?: number
    countId?: string
    pages?: number
  }

  type Picture = {
    /** 图片 id */
    id?: number
    /** 图片访问地址 */
    url?: string
    /** 缩略图访问地址 */
    thumbnailUrl?: string
    /** 图片名称 */
    name?: string
    /** 图片简介 */
    introduction?: string
    /** 图片分类 */
    category?: string
    /** 标签（JSON 数组字符串） */
    tags?: string
    /** 文件体积（字节） */
    picSize?: number
    /** 图片宽度 */
    picWidth?: number
    /** 图片高度 */
    picHeight?: number
    /** 图片宽高比 */
    picScale?: number
    /** 图片格式 */
    picFormat?: string
    /** 创建用户 id */
    userId?: number
    /** 创建时间 */
    createTime?: string
    /** 编辑时间 */
    editTime?: string
    /** 更新时间 */
    updateTime?: string
    reviewStatus?: number
    reviewMessage?: string
    reviewerId?: number
    reviewTime?: string
  }

  type PictureEditRequest = {
    /** 图片 id */
    id: number
    /** 图片名称 */
    name?: string
    /** 图片简介 */
    introduction?: string
    /** 图片分类 */
    category?: string
    /** 图片标签列表 */
    tags?: string[]
  }

  type PictureQueryRequest = {
    /** 当前页号 */
    current?: number
    /** 页面大小 */
    pageSize?: number
    /** 排序字段 */
    sortField?: string
    /** 排序顺序 */
    sortOrder?: string
    /** 图片 id */
    id?: number
    /** 图片名称 */
    name?: string
    /** 图片简介 */
    introduction?: string
    /** 图片分类 */
    category?: string
    /** 图片标签列表 */
    tags?: string[]
    /** 文件体积 */
    picSize?: number
    /** 图片宽度 */
    picWidth?: number
    /** 图片高度 */
    picHeight?: number
    /** 图片宽高比 */
    picScale?: number
    /** 图片格式 */
    picFormat?: string
    /** 搜索词（同时匹配名称、简介） */
    searchText?: string
    /** 创建用户 id */
    userId?: number
    /** 图片状态：0-待审核; 1-通过; 2-拒绝 */
    reviewStatus?: number
    /** 审核信息 */
    reviewMessage?: string
    /** 审核人 id */
    reviewerId?: number
  }

  type PictureReviewRequest = {
    /** 图片 id */
    id?: number
    /** 审核状态：0-待审核, 1-通过, 2-拒绝 */
    reviewStatus?: number
    /** 审核信息 */
    reviewMessage?: string
  }

  type PictureTagCategory = {
    /** 标签列表 */
    tagList?: string[]
    /** 分类列表 */
    categoryList?: string[]
  }

  type PictureUpdateRequest = {
    /** 图片 id */
    id: number
    /** 图片名称 */
    name?: string
    /** 图片简介 */
    introduction?: string
    /** 图片分类 */
    category?: string
    /** 图片标签列表 */
    tags?: string[]
  }

  type PictureUploadByBatchRequest = {
    /** 搜索词 */
    searchText?: string
    /** 抓取数量 */
    count?: number
    /** 名称前缀 */
    namePrefix?: string
  }

  type PictureUploadRequest = {
    /** 图片 id（不为空时表示重新上传更新） */
    id?: number
    /** 图片url */
    fileUrl?: string
    /** 图片名称 */
    picName?: string
  }

  type PictureVO = {
    /** 图片 id */
    id?: number
    /** 图片访问地址 */
    url?: string
    /** 缩略图访问地址 */
    thumbnailUrl?: string
    /** 图片名称 */
    name?: string
    /** 图片简介 */
    introduction?: string
    /** 图片标签列表 */
    tags?: string[]
    /** 图片分类 */
    category?: string
    /** 文件体积（字节） */
    picSize?: number
    /** 图片宽度 */
    picWidth?: number
    /** 图片高度 */
    picHeight?: number
    /** 图片宽高比 */
    picScale?: number
    /** 图片格式 */
    picFormat?: string
    /** 创建用户 id */
    userId?: number
    /** 创建时间 */
    createTime?: string
    /** 编辑时间 */
    editTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 创建用户信息 */
    user?: UserVO
  }

  type testDownloadFileParams = {
    filepath: string
  }

  type uploadPictureParams = {
    pictureUploadRequest: PictureUploadRequest
  }

  type User = {
    /** 用户 id */
    id?: number
    /** 用户账号 */
    userAccount?: string
    /** 用户昵称 */
    userName?: string
    /** 用户头像 URL */
    userAvatar?: string
    /** 用户简介 */
    userProfile?: string
    /** 用户角色 */
    userRole?: string
    /** 会员过期时间 */
    vipExpireTime?: string
    /** 会员兑换码 */
    vipCode?: string
    /** 会员编号 */
    vipNumber?: number
    /** 分享码 */
    shareCode?: string
    /** 邀请用户 id */
    inviteUser?: number
    /** 编辑时间 */
    editTime?: string
    /** 创建时间 */
    createTime?: string
    /** 更新时间 */
    updateTime?: string
  }

  type UserAddRequest = {
    /** 用户昵称 */
    userName?: string
    /** 账号 */
    userAccount?: string
    /** 用户头像 URL */
    userAvatar?: string
    /** 用户简介 */
    userProfile?: string
    /** 用户角色 */
    userRole?: string
  }

  type UserLoginRequest = {
    /** 账号 */
    userAccount?: string
    /** 密码 */
    userPassword?: string
  }

  type UserQueryRequest = {
    /** 当前页号 */
    current?: number
    /** 页面大小 */
    pageSize?: number
    /** 排序字段 */
    sortField?: string
    /** 排序顺序 */
    sortOrder?: string
    /** 用户 id */
    id?: number
    /** 用户昵称 */
    userName?: string
    /** 账号 */
    userAccount?: string
    /** 用户简介 */
    userProfile?: string
    /** 用户角色 */
    userRole?: string
  }

  type UserRegisterRequest = {
    /** 账号 */
    userAccount?: string
    /** 密码 */
    userPassword?: string
    /** 确认密码 */
    checkPassword?: string
  }

  type UserUpdateRequest = {
    /** 用户 id */
    id: number
    /** 用户昵称 */
    userName?: string
    /** 用户头像 URL */
    userAvatar?: string
    /** 用户简介 */
    userProfile?: string
    /** 用户角色 */
    userRole?: string
  }

  type UserVO = {
    /** 用户 id */
    id?: number
    /** 用户账号 */
    userAccount?: string
    /** 用户昵称 */
    userName?: string
    /** 用户头像 URL */
    userAvatar?: string
    /** 用户简介 */
    userProfile?: string
    /** 用户角色 */
    userRole?: string
    /** 创建时间 */
    createTime?: string
  }
}
