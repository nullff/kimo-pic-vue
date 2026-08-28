# 云图库（kimo-pic-vue）项目状态文档

> 本文件用于在切换对话后快速恢复项目上下文。内容随项目推进更新。

## 一、项目概览

- 项目名：kimo-pic-vue（前端），产品名“云图库 / KIMOJU”
- 定位：图片托管与管理平台（上传、导入、审核、管理、浏览、下载、私有空间、搜索、分享）
- 当前形态：Vite + Vue 3 + TypeScript 单页应用，Ant Design Vue 4 组件库，后端为本地 Java 服务
- 后端地址：`http://localhost:8123`（OpenAPI 文档：`http://localhost:8123/api/v3/api-docs`）
- 前端代理：Vite dev server 将 `/api` 代理到 `http://localhost:8123`

## 二、技术栈

| 类别 | 选型 |
| --- | --- |
| 框架 | Vue 3.5（Composition API + `<script setup lang="ts">`） |
| 构建 | Vite 8 |
| UI | Ant Design Vue 4.2 + @ant-design/icons-vue 7 |
| 路由 | Vue Router 5（`createWebHistory`） |
| 状态 | Pinia 4 |
| 请求 | Axios 1（实例可调用，响应拦截器处理 `code === 40100`） |
| 类型 | TypeScript ~6.0 |
| API 生成 | @umijs/openapi 1.14（`npm run openapi`） |
| 日期 | dayjs（已显式声明依赖） |
| 颜色选择 | vue3-colorpicker 2.x（v2 API：`v-model:pureColor` + `format="hex"` + `@change`） |
| 下载 | file-saver + 原生 anchor（跨域直链用 anchor 优先） |
| 规范 | ESLint 10 + oxlint 1.78 + Prettier |

Node 版本要求：`^22.18.0 || >=24.12.0`（本机曾用 v22.12.0 会出现 EBADENGINE 警告，可升级 Node 消除）。

## 三、常用命令

```bash
npm install                 # 安装依赖
npm run openapi             # 从后端 OpenAPI 重新生成 src/api 代码（后端接口更新后必须执行）
npm run dev                 # 开发服务器（默认 5173）
npm run type-check          # vue-tsc 类型检查
npm run lint                # eslint + oxlint（带 --fix）
npm run format              # prettier 格式化 src
npm run build               # 类型检查 + 生产构建
```

推荐启动方式（保证 `localhost` 和 `127.0.0.1` 都能访问）：

```bash
npm run dev -- --host 0.0.0.0 --port 5173 --strictPort
```

注意：5173 端口曾被另一个项目（Kimo AI Hub）占用导致两个地址内容不同；排查用 `netstat -ano | findstr :5173`。

## 四、目录结构

```text
src/
├── access.ts               # 全局路由守卫（管理员路径校验 + 首次拉取登录态）
├── main.ts                 # 入口（Antd / Pinia / Router / access）
├── request.ts              # Axios 实例 + 40100 跳登录拦截
├── api/                    # npm run openapi 生成（user/picture/space/file/health + typings.d.ts）
├── components/
│   ├── GlobalHeader.vue    # 全局头部：logo、菜单、登录态/退出、按角色过滤菜单、头像下拉“我的空间”
│   ├── GlobalSider.vue     # 全局侧边栏：公共图库 / 我的空间 / 创建团队 + “我的团队”分组（登录显示，<992px 折叠）
│   ├── PictureUpload.vue   # 本地上传（受控组件：picture + spaceId + onSuccess；jpg/png/webp/gif/bmp）
│   ├── UrlPictureUpload.vue# URL 导入（受控组件，同上；支持 initialUrl 自动填入）
│   ├── PictureReviewModal.vue # 审核通过/拒绝弹窗（填原因，拒绝为危险按钮）
│   ├── ImageCropperModal.vue # 图片编辑弹窗（裁剪比例/90°与任意角度旋转/缩放，确认后上传覆盖）
│   ├── ImageOutPaintingModal.vue # AI 扩图弹窗（目标比例/2-3倍扩展、任务轮询、应用结果上传）
│   ├── PictureTagList.vue  # 图片标签单行省略 + 悬停 Tooltip 展示完整标签
│   ├── analyze/            # 空间分析组件（SpaceUsage/Category/Tag/Size/User/RankAnalyze）
│   ├── PictureList.vue     # 图片列表（缩略图/等高卡片；showOp 显示 搜索/分享/编辑/删除 操作）
│   ├── PictureSearchForm.vue # 图片属性搜索表单（关键词/分类/标签 + 更多筛选：时间/名称/简介/宽高/格式）
│   ├── ShareModal.vue      # 通用分享弹窗（复制链接 + a-qrcode 二维码）
│   └── BatchEditPictureModal.vue # 批量编辑弹窗（分类/标签/命名规则，作用于当前页图片）
├── composables/useElementSize.ts  # ResizeObserver 测量元素尺寸
├── constants/picture.ts    # 审核状态枚举/映射/选项
├── constants/space.ts      # 空间级别枚举/映射/选项（普通 0 / 专业 1 / 旗舰 2）
├── utils/echarts.ts        # ECharts 按需注册（含词云）+ 分析色板
├── echarts-wordcloud-shim.ts # echarts-wordcloud 类型 shim（tsconfig paths 映射）
├── layouts/BasicLayout.vue # 基础布局（ConfigProvider 主题 + Header + GlobalSider + Content/Footer）
├── router/index.ts         # 路由表（懒加载）
├── stores/loginUser.ts     # 登录态 store（真实接口）
├── utils/index.ts          # formatSize / downloadImage / toHexColor
└── views/
    ├── HomeView.vue            # 主页：banner + 搜索表单 + 图片网格（多级缓存接口）
    ├── LoginView.vue / RegisterView.vue
    ├── AddPicturePage.vue      # 创建/修改图片（支持 ?spaceId= 与 ?url= 自动填入）
    ├── AddPictureBatchPage.vue # 管理员批量抓取创建
    ├── PictureDetailView.vue   # 图片详情（预览/信息/主色调/下载/分享/以图搜图/编辑/删除/审核）
    ├── MySpacePage.vue         # 我的空间中间页（自动跳转）
    ├── SpaceDetailPage.vue     # 空间详情（容量进度条 + 属性搜索 + 颜色搜索 + 批量编辑 + 图片列表）
    ├── SpaceAnalyzePage.vue    # 空间分析（6 个分析卡片，URL 参数控制范围）
    ├── SpaceUserManagePage.vue # 空间成员管理（添加/改角色/删除成员）
    ├── AddSpacePage.vue        # 创建/编辑空间（级别介绍 + 管理员容量只读随级别）
    ├── SearchPicturePage.vue   # 以图搜图结果页（原图 + 相似图片 + 提取图片闭环）
    ├── UserManageView.vue      # 管理员用户管理
    └── admin/
        ├── PictureManagePage.vue # 管理员图片管理（含审核 + 刷新缓存 + nullSpaceId）
        └── SpaceManagePage.vue   # 管理员空间管理
```

## 五、已实现功能

1. **项目初始化**：BasicLayout / GlobalHeader / GlobalSider / 首页与关于页 / 路由懒加载 / 主题定制
2. **账号体系**：注册、登录（支持 redirect 回跳）、退出、登录态 store、40100 自动跳登录
3. **用户管理（管理员）**：分页表格、搜索、新增/编辑（账号只读）、删除确认、固定表头页内滚动
4. **图片上传/创建/修改**：本地文件上传（jpg/jpeg/png/webp/gif/bmp、≤2M）、URL 导入、创建后自动回填名称、编辑模式 `?id=` 回填、支持 `?spaceId=` 保存到空间、`?url=` 自动填入 URL 上传
5. **列表性能优化**：首页走多级缓存接口 `listPictureVoByPageWithMultiCache`；列表优先缩略图、详情页原图；标签单行省略 + Tooltip；卡片等高；管理员图片管理页“刷新缓存”按钮
6. **图片审核**：审核状态常量、管理页审核信息列 + 通过/拒绝（可填原因）、按审核状态筛选、详情页管理员快捷审核
7. **批量抓取创建（管理员）**：关键词/数量(1–30)/名称前缀，调 `/picture/upload/batch`
8. **空间体系（私有图库）**：管理员空间管理（搜索/分页/删除）；创建/编辑空间（级别介绍、管理员容量随级别只读）；我的空间中间页自动跳转；空间详情页（容量进度条、级别徽章、创建图片、空间内图片增删改查）
9. **图片搜索**：
   - 属性搜索（首页/空间详情/管理页通用）：关键词/标签/分类/编辑时间范围/名称/简介/宽度/高度/格式，基础 + 更多筛选折叠
   - 以图搜图：详情页与空间卡片入口，结果页展示相似图片并可“提取图片”跳转 URL 上传到私人空间
   - 颜色搜索（空间内）：vue3-colorpicker 选色，按主色调相似度返回结果
10. **图片分享**：通用 ShareModal（复制链接 + 二维码），详情页与空间卡片操作栏入口
11. **批量编辑（空间内）**：对当前页图片批量修改分类/标签/命名规则（`{序号}` 占位符）
12. **基础图片编辑**：创建/修改图片页上传后出现“编辑图片”按钮；弹窗内支持自由/固定比例裁剪（1:1、4:3、16:9、3:4、9:16）、90° 左/右旋转、任意角度旋转（-180°~180° 滑块，canvas 预处理）、放大/缩小；确认后复用 `/picture/upload`（携带 id/spaceId）覆盖保存，公共图库与空间图库均可用
13. **AI 扩图**：创建/修改图片页“编辑图片”旁新增“AI 扩图”按钮；弹窗左侧原始图、右侧结果图，支持目标比例（自由/1:1/4:3/16:9/3:4/9:16）与倍数（2 倍/3 倍）；创建任务后 3 秒轮询，成功后“应用结果”经 `/picture/upload/url` 携带 id 覆盖保存（不传 spaceId，后端自动复用原图空间）
14. **空间分析**：`/space_analyze` 页面按 URL 参数支持指定空间/公共图库/全部空间三种范围；6 张卡片：资源使用仪表盘、分类分组条形图、标签词云、大小分段环形饼图、用户上传折线图（日/周/月 + 用户 id 筛选）、空间使用排行柱状图（仅管理员，点击柱子跳转空间详情）；空间详情页与管理页已加分析入口
15. **团队空间**：`/add_space?type=1` 创建团队空间；侧边栏“创建团队”入口与“我的团队”分组（listMyTeamSpace）；`/spaceUserManage/:id` 成员管理（添加成员含角色选择、角色下拉修改、删除成员）；空间详情页/图片列表/图片详情按 `permissionList` 控制按钮显隐（管理员全权限、编辑者可上传/编辑/删除、浏览者只读）；空间管理页新增空间类别列与按类别搜索；我的空间只跳私有空间

## 六、路由与权限

| 路由 | 说明 | 权限 |
| --- | --- | --- |
| `/` | 主页图片列表 | 公开（后端控制未过审不可见；当前后端列表接口需登录） |
| `/about` | 关于页 | 公开 |
| `/add_picture` | 创建/修改图片（`?id=` 修改、`?spaceId=` 空间、`?url=` 自动填入） | 公开入口，上传需登录 |
| `/add_picture/batch` | 批量创建图片 | 仅管理员 |
| `/picture/:id` | 图片详情 | 公开（私有图片后端校验权限） |
| `/search_picture` | 以图搜图结果页 | 公开 |
| `/space_analyze` | 空间分析页（`spaceId`/`queryPublic`/`queryAll` 控制范围，排行仅管理员） | 需登录，范围权限后端校验 |
| `/spaceUserManage/:id` | 空间成员管理 | 需 `spaceUser:manage`（后端校验） |
| `/my_space` | 我的空间中间页（自动跳转） | 需登录（页面内处理） |
| `/add_space` | 创建/编辑空间（`?id=` 编辑） | 公开入口，后端校验 |
| `/space/:id` | 空间详情 | 本人/管理员/团队成员（后端校验） |
| `/user/login`、`/user/register` | 登录/注册 | 公开 |
| `/admin/userManage` | 用户管理 | 仅管理员 |
| `/admin/pictureManage` | 图片管理 | 仅管理员 |
| `/admin/spaceManage` | 空间管理 | 仅管理员 |

权限守卫在 `src/access.ts`：首次导航先拉取登录用户；`/admin` 与 `/add_picture/batch` 仅管理员。GlobalHeader 菜单按角色过滤；GlobalSider 登录后显示（公共图库 / 我的空间），`/space/:id`、`/add_space`、`/add_picture?spaceId` 高亮“我的空间”，其余路径保持上次选中。

## 七、设计规范（晴空云图 · 明亮）

- 主色 `#2E6BE6`、青色 `#35C4F0`、天空底 `#EAF6FF`、墨色文字 `#0E2A47`、次级文字 `#4D6480`
- 组件风格：白色圆角卡片（20px）、柔和阴影、玻璃拟态头部/侧边栏、浅色渐变背景
- 全局主题在 `BasicLayout.vue` 的 `a-config-provider`（colorPrimary / borderRadius / fontFamily）
- 页面规范：标题 + 卡片内容区；管理页复用“固定表头 + 表格内部滚动”模式（`useElementSize` + `scroll.y`）
- 移动端：375px 下自动堆叠、表格横向滚动、无页面级横向溢出；侧边栏 <992px 自动折叠

## 八、关键技术约定与踩坑记录

1. **OpenAPI 生成**（`scripts/openapi.mjs`）：
   - `apiPrefix` 必须写成 `"'/api'"`（带引号），否则生成 `${/api}` 错误代码
   - 英文文件名通过 `hook.customFileNames` 配置（不要写在顶层），目前映射 user/picture/space/file/health 五个控制器，新增控制器前缀需同步补充
   - 依赖 `tslib`，缺失时先 `npm i -D tslib`
   - 生成的 `src/api/*` 已加入 ESLint ignore
2. **Long id 是字符串**：后端 Long 序列化为字符串，前端一律直接传字符串，禁止 `Number(id)`；需要时用 `as unknown as number` 通过类型检查；**过滤 id 时不要用 `typeof id === 'number'`**（运行时是字符串），应只排除 `undefined/null`
3. **分页 total 是字符串**：`total.value = Number(res.data.data.total ?? 0)`，否则 antd 报 prop 类型警告
4. **图片 tags**：`PictureVO.tags` 是数组；`Picture.tags` 是 JSON 字符串，需 `JSON.parse` 并容错
5. **头像**：统一圆形 `a-avatar`，URL 为空/加载失败回退 `UserOutlined`；管理端编辑自己的资料后调用 `fetchLoginUser()` 刷新头部
6. **下载跨域**：file-saver 直接传 URL 会触发 CORS 控制台报错；优先用原生 `<a download>` 点击下载，失败再降级
7. **登录 redirect**：只接受 `/` 开头的内部路径；请求拦截器可能写入完整 URL，需过滤否则路由跳坏
8. **Vite 代理**：后端上下文路径是 `/api`，OpenAPI paths 不含前缀，代理 `/api` → `localhost:8123`
9. **上传接口**：`/picture/upload` 的 OpenAPI 未描述 file 字段，前端在组件里直接 `request('/api/picture/upload', { method:'POST', data: FormData })`（字段 `id?` + `spaceId?` + `file`）；URL 导入走 `/picture/upload/url`（支持 `spaceId`）
10. **组件通信**：遵循 props down / events up，子组件回调优先用 `emit`（如 PictureList `reload`、BatchEditPictureModal `success`），替代参考代码的 `onSuccess` prop；弹窗统一暴露 `openModal()`
11. **模板事件**：`@click="handle(item)"` 若函数返回另一个函数，返回的函数**不会**被调用（Vue 会忽略返回值）；需要 `@click="handle(item, $event)"` 或直接调用
12. **vue3-colorpicker v2**：参考代码的 `@pureColorChange` 是 v1 写法；v2 用 `v-model:pureColor` + `format="hex"` + `@change`（或 `watch` 兜底），样式引入 `vue3-colorpicker/style.css`
13. **二维码**：antdv 4.2 内置 `a-qrcode`，无需第三方库
14. **以图搜图**：后端接口为 `POST /picture/search/picture`（参考文档的 `/search/picture` 是错的，以接口文档为准）；`ImageSearchResult` 仅含 `thumbUrl`/`fromUrl`，无原图字段，“提取图片”使用的是缩略图地址
15. **颜色搜索**：后端 `Picture` 有 `picColor`，但 `PictureVO` 暂未声明该字段，详情页用交叉类型 `PictureVO & { picColor?: string }` 兼容；色值可能是 `0x080e0` 非标准格式，统一用 `toHexColor` 标准化
16. **批量编辑**：`PictureEditByBatchRequest` 字段为 `pictureIdList/spaceId/category/tags/nameRule`；命名规则占位符文案为 `{序号}`，只对空间详情页当前页生效
17. **外部图片防盗链**：百度图床缩略图需 `referrerpolicy="no-referrer"` 展示，否则裂图
18. **vue-cropper 1.1.4**：`npm i vue-cropper@next`；组件局部引入 `import { VueCropper } from 'vue-cropper'` + `import 'vue-cropper/dist/index.css'`，不用改 main.ts
19. **vue-cropper 类型 shim**：该库自带 typings 指向缺失声明的 `.vue` 文件，vue-tsc 会报 TS7016；已在 `tsconfig.app.json` 的 paths 将 `vue-cropper` 映射到 `src/vue-cropper-shim.ts`（仅类型检查用，运行时仍解析真实包），新增其方法时需同步补 shim
20. **vue-cropper 两个坑**：动态更换 `:img` 后必须调 `refresh()` 才会重新加载；切换 `fixedNumber` 后需调 `goAutoCrop()` 重建裁剪框
21. **图片跨域（COS）**：图片托管在腾讯云 COS，canvas 直接加载会污染；Vite 配置 `/cos` 代理到 COS 域名，`src/utils/image.ts` 的 `toLocalImageUrl` 把 COS URL 转同源地址（保留 query、归一双斜杠）；生产环境需 nginx 做同样代理
22. **任意角度旋转**：vue-cropper 只支持 90°，采用“原图 + 累计角度 → canvas 旋转 → blob URL → 更新 vue-cropper”方案；旋转为异步任务，需校验当前角度防止过期结果覆盖（旋转期间用户切换角度时丢弃旧结果）
23. **输出格式**：jpg/jpeg 输出 jpeg（白底），png/webp/gif/bmp 输出 png（规避后端 webp 本地上传缺陷、保留透明通道）；编辑后超过 2M 前端拦截提示
24. **AI 扩图接口**：`POST /picture/out_painting/create_task`（body 含 pictureId + parameters：`x_scale/y_scale` 为生成字段名、`outputRatio` 可选）与 `GET /picture/out_painting/get_task?taskId=`；任务状态 SUCCEEDED/FAILED/UNKNOWN 结束轮询；OpenAPI 生成时同名 Output 类被合并，`GetOutPaintingTaskResponse.output` 缺 `outputImageUrl`，组件内用交叉类型补充
25. **AI 扩图注意**：阿里云要求输入图尺寸不能过小（256×256 会报 InvalidParameter.ImageResolution），测试需用大图；扩图任务耗时较长，轮询期间“生成图片”按钮 loading 防重复提交，关闭弹窗不中断轮询（仅组件卸载时清理）
26. **ECharts 组合**：echarts@5.6 + vue-echarts@7 + echarts-wordcloud@2（vue-echarts 8 要求 echarts 6，与词云扩展不兼容）；按需注册集中在 `src/utils/echarts.ts`；echarts-wordcloud 为副作用注册且无类型声明，tsconfig paths 映射到 shim
27. **ECharts 类型坑**：事件参数类型需从 `echarts/core` 导入 `ECElementEvent`（从 `echarts` 导入会与 vue-echarts 内部类型冲突）；wordCloud 系列不在 EChartsOption 类型内，option 用 `as EChartsOption` 断言
28. **分析组件约定**：统一 Props `queryAll/queryPublic/spaceId`，`watchEffect` 驱动加载（用户分析组件额外响应 timeDimension/userId）；范围参数变化自动重新加载；空数据显示 a-empty
29. **团队空间常量**：`SPACE_TYPE_*`（私有 0/团队 1）、`SPACE_ROLE_*`（viewer/editor/admin）、`SPACE_PERMISSION_ENUM`（spaceUser:manage、picture:view/upload/edit/delete）在 `src/constants/space.ts`
30. **团队空间权限**：后端 SpaceUserAuthManager + `@SaSpaceCheckPermission` 提供成员权限；`getSpaceVOById` 按 permissionList 非空放行、`listPictureVOByPage` 删除 owner-only 遗留校验（后端已配合修复）；图片详情页权限语义：permissionList 非空时严格按权限列表，公共图库按本人/管理员
31. **数据库约束**：space 表唯一索引由 `uk_userId` 调整为 `(userId, spaceType)` 联合唯一，允许“一私有多团队”；创建团队空间需先执行对应 SQL 迁移
32. **本地环境与 git 注意**：
    - 沙箱 helper 曾因 `.git` 目录 ACL 归属异常（目录 owner 是另一个 SID）导致 `setup refresh` 失败、所有命令行不可用；修复方式：管理员 PowerShell 执行 `takeown /f <项目> /r /d y` + `icacls <项目> /grant "*<当前用户SID>:(OI)(CI)F" /t`
    - 沙箱正常后 `.git` 目录会被设置只读 DENY ACE（沙箱内进程无法写 `.git`），`git add/commit` 需走提权（`require_escalated`）执行；`git status/log` 可用 `git -c safe.directory='<项目路径>'` 在沙箱内读取
    - 后端启动：本机默认 JAVA_HOME 是 JDK 17，但后端要求 Java 21，需用 `C:\Users\nullff\.jdks\ms-21.0.7`；同时需注入环境变量 `ALIYUN_AI_API_KEY`（AI 扩图依赖，用户环境变量中不存在，需在 IDEA 运行配置或启动命令中设置）
    - 前端 dev server 建议以非沙箱方式启动（沙箱内出站受限曾导致 `/cos` 代理 502）
    - MySQL 客户端路径：`D:\environment\MySQL\MySQL Server 8.0\bin\mysql.exe`（库 `xm-kimopic`，root/abc123，仅本机联调用）

## 九、联调环境与测试账号

- 后端：`http://localhost:8123`（需自行启动；Java 21 + `ALIYUN_AI_API_KEY` 环境变量；`/api/health` 返回 `{"code":0,"data":"ok"}`）
- 管理员：`kimoju / 12345678`（已有空间：旗舰版）
- 普通用户：`kimo_test_20260811 / 12345678`（已有空间：普通版）
- 测试图片资源：`node_modules/.tmp/upload-test.png`、`test-upload.webp`（临时生成）
- 联调约定：测试产生的临时图片/用户使用后通过管理页/空间删除，不留脏数据

## 十、协作沉淀（与新对话快速对齐）

- 全程使用**中文**交流
- 开发前先查 **Context7** 技术文档；页面设计尽量遵循 **frontend-design skill**（晴空云图风格、避免模板化）
- Vue 开发遵循 **vue-best-practices skill**（Composition API、SFC 顺序 script→template→style、组件拆分、props down/events up）
- 常规流程：先出 `<proposed_plan>` 供审批，再执行；简单增量可直接实现
- 浏览器验证：用 Playwright 操作 + 截图，截图交给 **luma image_understand** 做视觉检查
- 用户偏好：参考代码不必完全照搬，可基于审美改进，但要稳定易用
- 每个功能完成后跑 `type-check` / `lint` / `build` 并做浏览器实测

## 十一、当前状态与已知问题

### 当前状态

- 已完成：空间体系、属性搜索、以图搜图、颜色搜索、分享、批量编辑、多级缓存/缩略图、刷新缓存、上传格式扩展、基础图片编辑（裁剪/旋转/缩放）、AI 扩图、空间分析、团队空间（成员管理 + 权限控制）；全部通过静态检查与浏览器联调
- 已提交：`7eae225`（基础图片编辑 + AI 扩图 + 空间分析）、`a089611`（团队空间 + 成员管理 + 权限控制）；工作区当前干净

### 已知问题（需要后端配合或后续处理）

1. **后端本地上传不支持 webp**：`/picture/upload` 对 webp 返回“上传失败”（URL 导入 webp 正常）；前端已放开格式，需后端补充 webp 解码支持
2. **图片列表接口需登录**：后端当前 `/picture/list/page/vo*` 未登录返回 40100，未登录访问首页会被跳登录；如预期首页公开需后端放宽
3. **以图搜图无原图字段**：`ImageSearchResult` 只有 `thumbUrl/fromUrl`，“提取图片”上传的是缩略图地址；如需原图需后端补充字段
4. **成员删除接口待核实**：以管理员删除非创建者成员时偶发返回 40101（创建者/自己可删），需确认后端删除成员的权限规则；清理测试数据可用 SQL `DELETE FROM space_user WHERE spaceId=<id>` 兜底

### 尚未开发（可作为后续方向）

- 图片详情页完整版（相关推荐、评论、点赞收藏）
- 会员/VIP 体系与空间容量扩容（当前容量随级别固定）
- 微信 JS-SDK 卡片分享
- 管理员“修复图片主色调”（`repairPictureColor`）管理入口
- 颜色搜索尺寸预设（需要后端范围查询字段）
