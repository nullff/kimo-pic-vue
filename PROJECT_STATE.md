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
│   ├── GlobalSider.vue     # 全局侧边栏：公共图库 / 我的空间（登录显示，<992px 折叠）
│   ├── PictureUpload.vue   # 本地上传（受控组件：picture + spaceId + onSuccess；jpg/png/webp/gif/bmp）
│   ├── UrlPictureUpload.vue# URL 导入（受控组件，同上；支持 initialUrl 自动填入）
│   ├── PictureReviewModal.vue # 审核通过/拒绝弹窗（填原因，拒绝为危险按钮）
│   ├── PictureTagList.vue  # 图片标签单行省略 + 悬停 Tooltip 展示完整标签
│   ├── PictureList.vue     # 图片列表（缩略图/等高卡片；showOp 显示 搜索/分享/编辑/删除 操作）
│   ├── PictureSearchForm.vue # 图片属性搜索表单（关键词/分类/标签 + 更多筛选：时间/名称/简介/宽高/格式）
│   ├── ShareModal.vue      # 通用分享弹窗（复制链接 + a-qrcode 二维码）
│   └── BatchEditPictureModal.vue # 批量编辑弹窗（分类/标签/命名规则，作用于当前页图片）
├── composables/useElementSize.ts  # ResizeObserver 测量元素尺寸
├── constants/picture.ts    # 审核状态枚举/映射/选项
├── constants/space.ts      # 空间级别枚举/映射/选项（普通 0 / 专业 1 / 旗舰 2）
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

## 六、路由与权限

| 路由 | 说明 | 权限 |
| --- | --- | --- |
| `/` | 主页图片列表 | 公开（后端控制未过审不可见；当前后端列表接口需登录） |
| `/about` | 关于页 | 公开 |
| `/add_picture` | 创建/修改图片（`?id=` 修改、`?spaceId=` 空间、`?url=` 自动填入） | 公开入口，上传需登录 |
| `/add_picture/batch` | 批量创建图片 | 仅管理员 |
| `/picture/:id` | 图片详情 | 公开（私有图片后端校验权限） |
| `/search_picture` | 以图搜图结果页 | 公开 |
| `/my_space` | 我的空间中间页（自动跳转） | 需登录（页面内处理） |
| `/add_space` | 创建/编辑空间（`?id=` 编辑） | 公开入口，后端校验 |
| `/space/:id` | 空间详情 | 本人或管理员（后端校验） |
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

## 九、联调环境与测试账号

- 后端：`http://localhost:8123`（需自行启动；`/api/health` 返回 `{"code":0,"data":"ok"}`）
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

- 已完成：空间体系、属性搜索、以图搜图、颜色搜索、分享、批量编辑、多级缓存/缩略图、刷新缓存、上传格式扩展；全部通过静态检查与浏览器联调
- 未提交历史：本文件编写时工作区包含大量未提交改动（空间/搜索/分享/批量编辑等），下次提交建议整体提交一次

### 已知问题（需要后端配合或后续处理）

1. **后端本地上传不支持 webp**：`/picture/upload` 对 webp 返回“上传失败”（URL 导入 webp 正常）；前端已放开格式，需后端补充 webp 解码支持
2. **图片列表接口需登录**：后端当前 `/picture/list/page/vo*` 未登录返回 40100，未登录访问首页会被跳登录；如预期首页公开需后端放宽
3. **PictureVO 缺 picColor**：详情页主色调展示依赖后端在 PictureVO 补充该字段
4. **以图搜图无原图字段**：`ImageSearchResult` 只有 `thumbUrl/fromUrl`，“提取图片”上传的是缩略图地址；如需原图需后端补充字段

### 尚未开发（可作为后续方向）

- 图片详情页完整版（相关推荐、评论、点赞收藏）
- 会员/VIP 体系与空间容量扩容（当前容量随级别固定）
- 微信 JS-SDK 卡片分享
- 管理员“修复图片主色调”（`repairPictureColor`）管理入口
- 颜色搜索尺寸预设（需要后端范围查询字段）
