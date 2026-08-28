declare namespace API {
  type BaseResponseBoolean = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: boolean
    /** 提示信息 */
    message?: string
  }

  type BaseResponseCreateOutPaintingTaskResponse = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: CreateOutPaintingTaskResponse
    /** 提示信息 */
    message?: string
  }

  type BaseResponseGetOutPaintingTaskResponse = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: GetOutPaintingTaskResponse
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

  type BaseResponseListImageSearchResult = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: ImageSearchResult[]
    /** 提示信息 */
    message?: string
  }

  type BaseResponseListPictureVO = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: PictureVO[]
    /** 提示信息 */
    message?: string
  }

  type BaseResponseListSpace = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: Space[]
    /** 提示信息 */
    message?: string
  }

  type BaseResponseListSpaceCategoryAnalyzeResponse = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: SpaceCategoryAnalyzeResponse[]
    /** 提示信息 */
    message?: string
  }

  type BaseResponseListSpaceLevel = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: SpaceLevel[]
    /** 提示信息 */
    message?: string
  }

  type BaseResponseListSpaceSizeAnalyzeResponse = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: SpaceSizeAnalyzeResponse[]
    /** 提示信息 */
    message?: string
  }

  type BaseResponseListSpaceTagAnalyzeResponse = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: SpaceTagAnalyzeResponse[]
    /** 提示信息 */
    message?: string
  }

  type BaseResponseListSpaceUserAnalyzeResponse = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: SpaceUserAnalyzeResponse[]
    /** 提示信息 */
    message?: string
  }

  type BaseResponseListSpaceUserVO = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: SpaceUserVO[]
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

  type BaseResponseMapStringLong = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: Record<string, any>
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

  type BaseResponsePageSpace = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: PageSpace
    /** 提示信息 */
    message?: string
  }

  type BaseResponsePageSpaceVO = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: PageSpaceVO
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

  type BaseResponseSpace = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: Space
    /** 提示信息 */
    message?: string
  }

  type BaseResponseSpaceUsageAnalyzeResponse = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: SpaceUsageAnalyzeResponse
    /** 提示信息 */
    message?: string
  }

  type BaseResponseSpaceUser = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: SpaceUser
    /** 提示信息 */
    message?: string
  }

  type BaseResponseSpaceVO = {
    /** 状态码 */
    code?: number
    /** 响应数据 */
    data?: SpaceVO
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

  type CreateOutPaintingTaskResponse = {
    /** 任务输出 */
    output?: Output
    /** 接口错误码 */
    code?: string
    /** 接口错误信息 */
    message?: string
    /** 请求唯一标识 */
    requestId?: string
  }

  type CreatePictureOutPaintingTaskRequest = {
    /** 图片 id */
    pictureId?: number
    /** 扩图参数 */
    parameters?: Parameters
  }

  type DeleteRequest = {
    /** 要删除的数据 id */
    id: number
  }

  type GetOutPaintingTaskResponse = {
    /** 请求唯一标识 */
    requestId?: string
    /** 输出信息 */
    output?: Output
  }

  type getPictureByIdParams = {
    id: number
  }

  type getPictureOutPaintingTaskParams = {
    taskId: string
  }

  type getPictureVOByIdParams = {
    id: number
  }

  type getSpaceByIdParams = {
    id: number
  }

  type getSpaceVOByIdParams = {
    id: number
  }

  type getUserByIdParams = {
    id: number
  }

  type getUserVOByIdParams = {
    id: number
  }

  type ImageSearchResult = {
    /** 缩略图地址 */
    thumbUrl?: string
    /** 来源地址 */
    fromUrl?: string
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

  type Output = {
    /** 任务 ID */
    taskId?: string
    /** 任务状态 */
    taskStatus?: string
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

  type PageSpace = {
    records?: Space[]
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

  type PageSpaceVO = {
    records?: SpaceVO[]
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

  type Parameters = {
    /** 可选，逆时针旋转角度，默认值 0，取值范围 [0, 359] */
    angle?: number
    /** 可选，输出图像的宽高比，默认空字符串，不设置宽高比 */
    outputRatio?: string
    /** 可选，在图像上方添加像素，默认值 0 */
    topOffset?: number
    /** 可选，在图像下方添加像素，默认值 0 */
    bottomOffset?: number
    /** 可选，在图像左侧添加像素，默认值 0 */
    leftOffset?: number
    /** 可选，在图像右侧添加像素，默认值 0 */
    rightOffset?: number
    /** 可选，开启图像最佳质量模式，默认值 false */
    bestQuality?: boolean
    /** 可选，限制模型生成的图像文件大小，默认值 true */
    limitImageSize?: boolean
    /** 可选，添加 "Generated by AI" 水印，默认值 true */
    addWatermark?: boolean
    /** 可选，图像居中，在水平方向上按比例扩展，默认值 1.0，范围 [1.0, 3.0] */
    x_scale?: number
    /** 可选，图像居中，在垂直方向上按比例扩展，默认值 1.0，范围 [1.0, 3.0] */
    y_scale?: number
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
    /** 图片主色调 */
    picColor?: string
    /** 创建用户 id */
    userId?: number
    /** 空间 id */
    spaceId?: number
    /** 创建时间 */
    createTime?: string
    /** 编辑时间 */
    editTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 审核状态：0-待审核; 1-通过; 2-拒绝 */
    reviewStatus?: number
    /** 审核信息 */
    reviewMessage?: string
    /** 审核人 id */
    reviewerId?: number
    /** 审核时间 */
    reviewTime?: string
  }

  type PictureEditByBatchRequest = {
    /** 图片 id 列表 */
    pictureIdList?: number[]
    /** 空间 id */
    spaceId?: number
    /** 分类 */
    category?: string
    /** 标签 */
    tags?: string[]
    /** 重命名规则，支持 {序号} 动态变量 */
    nameRule?: string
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
    /** 空间 id */
    spaceId?: number
    /** 是否只查询 spaceId 为 null 的数据 */
    nullSpaceId?: boolean
    /** 开始编辑时间 */
    startEditTime?: string
    /** 结束编辑时间 */
    endEditTime?: string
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
    /** 空间 id */
    spaceId?: number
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
    /** 图片主色调 */
    picColor?: string
    /** 创建用户 id */
    userId?: number
    /** 空间 id */
    spaceId?: number
    /** 创建时间 */
    createTime?: string
    /** 编辑时间 */
    editTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 创建用户信息 */
    user?: UserVO
    /** 权限列表 */
    permissionList?: string[]
  }

  type SearchPictureByColorRequest = {
    /** 图片主色调 */
    picColor?: string
    /** 空间 id */
    spaceId?: number
  }

  type SearchPictureByPictureRequest = {
    /** 图片 id */
    pictureId?: number
  }

  type Space = {
    /** 空间id */
    id?: number
    /** 空间名称 */
    spaceName?: string
    /** 空间级别：0-普通版 1-专业版 2-旗舰版 */
    spaceLevel?: number
    /** 空间图片的最大总大小 */
    maxSize?: number
    /** 空间图片的最大数量 */
    maxCount?: number
    /** 当前空间下图片的总大小 */
    totalSize?: number
    /** 当前空间下的图片数量 */
    totalCount?: number
    /** 创建用户 id */
    userId?: number
    /** 空间类型：0-私有 1-团队 */
    spaceType?: number
    /** 创建时间 */
    createTime?: string
    /** 编辑时间 */
    editTime?: string
    /** 更新时间 */
    updateTime?: string
  }

  type SpaceAddRequest = {
    /** 空间名称 */
    spaceName?: string
    /** 空间级别：0-普通版 1-专业版 2-旗舰版 */
    spaceLevel?: number
    /** 空间类型：0-私有 1-团队 */
    spaceType?: number
  }

  type SpaceCategoryAnalyzeRequest = {
    /** 空间 ID（仅在queryPublic和queryAll都为false时生效） */
    spaceId?: number
    /** 是否分析公共图库 */
    queryPublic?: boolean
    /** 是否全空间分析 */
    queryAll?: boolean
  }

  type SpaceCategoryAnalyzeResponse = {
    /** 图片分类 */
    category?: string
    /** 图片数量 */
    count?: number
    /** 分类图片总大小 */
    totalSize?: number
  }

  type SpaceEditRequest = {
    /** 空间 id */
    id: number
    /** 空间名称 */
    spaceName?: string
  }

  type SpaceLevel = {
    value?: number
    text?: string
    maxCount?: number
    maxSize?: number
  }

  type SpaceQueryRequest = {
    /** 当前页号 */
    current?: number
    /** 页面大小 */
    pageSize?: number
    /** 排序字段 */
    sortField?: string
    /** 排序顺序 */
    sortOrder?: string
    /** 空间id */
    id?: number
    /** 用户 id */
    userId?: number
    /** 空间名称 */
    spaceName?: string
    /** 空间级别：0-普通版 1-专业版 2-旗舰版 */
    spaceLevel?: number
    /** 空间类型：0-私有 1-团队 */
    spaceType?: number
  }

  type SpaceRankAnalyzeRequest = {
    /** 排名前 N 的空间 */
    topN?: number
  }

  type SpaceSizeAnalyzeRequest = {
    /** 空间 ID（仅在queryPublic和queryAll都为false时生效） */
    spaceId?: number
    /** 是否分析公共图库 */
    queryPublic?: boolean
    /** 是否全空间分析 */
    queryAll?: boolean
  }

  type SpaceSizeAnalyzeResponse = {
    /** 图片大小范围 */
    sizeRange?: string
    /** 图片数量 */
    count?: number
  }

  type SpaceTagAnalyzeRequest = {
    /** 空间 ID（仅在queryPublic和queryAll都为false时生效） */
    spaceId?: number
    /** 是否分析公共图库 */
    queryPublic?: boolean
    /** 是否全空间分析 */
    queryAll?: boolean
  }

  type SpaceTagAnalyzeResponse = {
    /** 标签名称 */
    tag?: string
    /** 使用次数 */
    count?: number
  }

  type SpaceUpdateRequest = {
    /** 空间id */
    id?: number
    /** 空间名称 */
    spaceName?: string
    /** 空间级别：0-普通版 1-专业版 2-旗舰版 */
    spaceLevel?: number
    /** 空间图片的最大总大小 */
    maxSize?: number
    /** 空间图片的最大数量 */
    maxCount?: number
  }

  type SpaceUsageAnalyzeRequest = {
    /** 空间 ID（仅在queryPublic和queryAll都为false时生效） */
    spaceId?: number
    /** 是否分析公共图库 */
    queryPublic?: boolean
    /** 是否全空间分析 */
    queryAll?: boolean
  }

  type SpaceUsageAnalyzeResponse = {
    /** 已使用大小 */
    usedSize?: number
    /** 总大小 */
    maxSize?: number
    /** 空间使用比例 */
    sizeUsageRatio?: number
    /** 当前图片数量 */
    usedCount?: number
    /** 最大图片数量 */
    maxCount?: number
    /** 图片数量占比 */
    countUsageRatio?: number
  }

  type SpaceUser = {
    /** id */
    id?: number
    /** 空间 id */
    spaceId?: number
    /** 用户 id */
    userId?: number
    /** 空间角色：viewer/editor/admin */
    spaceRole?: string
    /** 创建时间 */
    createTime?: string
    /** 更新时间 */
    updateTime?: string
  }

  type SpaceUserAddRequest = {
    /** 空间 ID */
    spaceId?: number
    /** 用户 ID */
    userId?: number
    /** 空间角色：viewer/editor/admin */
    spaceRole?: string
  }

  type SpaceUserAnalyzeRequest = {
    /** 空间 ID（仅在queryPublic和queryAll都为false时生效） */
    spaceId?: number
    /** 是否分析公共图库 */
    queryPublic?: boolean
    /** 是否全空间分析 */
    queryAll?: boolean
    /** 用户 ID */
    userId?: number
    /** 时间维度：day / week / month */
    timeDimension?: string
  }

  type SpaceUserAnalyzeResponse = {
    /** 时间区间 */
    period?: string
    /** 上传数量 */
    count?: number
  }

  type SpaceUserEditRequest = {
    /** 空间用户id */
    id?: number
    /** 空间角色：viewer/editor/admin */
    spaceRole?: string
  }

  type SpaceUserQueryRequest = {
    /** ID */
    id?: number
    /** 空间 ID */
    spaceId?: number
    /** 用户 ID */
    userId?: number
    /** 空间角色：viewer/editor/admin */
    spaceRole?: string
  }

  type SpaceUserVO = {
    /** id */
    id?: number
    /** 空间 id */
    spaceId?: number
    /** 用户 id */
    userId?: number
    /** 空间角色：viewer/editor/admin */
    spaceRole?: string
    /** 创建时间 */
    createTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 用户信息 */
    user?: UserVO
    /** 空间信息 */
    space?: SpaceVO
  }

  type SpaceVO = {
    /** id */
    id?: number
    /** 空间名称 */
    spaceName?: string
    /** 空间级别：0-普通版 1-专业版 2-旗舰版 */
    spaceLevel?: number
    /** 空间类型：0-私有 1-团队 */
    spaceType?: number
    /** 空间图片的最大总大小 */
    maxSize?: number
    /** 空间图片的最大数量 */
    maxCount?: number
    /** 当前空间下图片的总大小 */
    totalSize?: number
    /** 当前空间下的图片数量 */
    totalCount?: number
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
    /** 权限列表 */
    permissionList?: string[]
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
