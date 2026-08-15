# 云图库（kimo-pic-vue）项目状态文档

> 本文件用于在切换对话后快速恢复项目上下文。内容随项目推进更新。

## 一、项目概览

- 项目名：kimo-pic-vue（前端），产品名“云图库 / KIMOJU”
- 定位：图片托管与管理平台（上传、导入、审核、管理、浏览、下载）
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
├── api/                    # npm run openapi 生成（user/picture/file/health + typings.d.ts）
├── components/
│   ├── GlobalHeader.vue    # 全局头部：logo、菜单、登录态/退出、按角色过滤菜单
│   ├── PictureUpload.vue   # 本地上传（受控组件：picture + onSuccess）
│   ├── UrlPictureUpload.vue# URL 导入（受控组件，同上）
│   └── PictureReviewModal.vue # 审核通过/拒绝弹窗（填原因，拒绝为危险按钮）
├── composables/useElementSize.ts  # ResizeObserver 测量元素尺寸
├── constants/picture.ts    # 审核状态枚举/映射/选项
├── layouts/BasicLayout.vue # 基础布局（ConfigProvider 主题 + Header/Content/Footer）
├── router/index.ts         # 路由表
├── stores/loginUser.ts     # 登录态 store（真实接口）
├── utils/index.ts          # formatSize / downloadImage
└── views/
    ├── HomeView.vue            # 主页：紧凑 banner + 搜索/分类/标签 + 图片网格
    ├── LoginView.vue / RegisterView.vue
    ├── AddPicturePage.vue      # 创建/修改图片（文件上传 + URL 上传 Tabs）
    ├── AddPictureBatchPage.vue # 管理员批量抓取创建
    ├── PictureDetailView.vue   # 图片详情（预览/信息/下载/编辑/删除/审核）
    ├── UserManageView.vue      # 管理员用户管理
    └── admin/PictureManagePage.vue # 管理员图片管理（含审核）
```

## 五、已实现功能

1. **项目初始化**：BasicLayout / GlobalHeader / 首页与关于页 / 路由懒加载 / 主题定制
2. **账号体系**：注册、登录（支持 redirect 回跳）、退出、登录态 store、40100 自动跳登录
3. **用户管理（管理员）**：分页表格、搜索、新增/编辑（账号只读）、删除确认、固定表头页内滚动
4. **图片上传/创建/修改**：本地文件上传（jpg/png、≤2M）、URL 导入、创建后自动回填名称、编辑模式 `?id=` 回填
5. **主页图片列表**：关键词搜索、分类 Tabs、可勾选标签、响应式网格、分页、点击进详情
6. **图片详情**：大图预览（可放大）、作者/元信息、下载（anchor 直链）、作者或管理员编辑/删除
7. **图片审核**：审核状态常量、管理页审核信息列 + 通过/拒绝（可填原因）、按审核状态筛选、详情页管理员快捷审核
8. **批量抓取创建（管理员）**：关键词/数量(1–30)/名称前缀，调 `/picture/upload/batch`，成功跳主页

## 六、路由与权限

| 路由 | 说明 | 权限 |
| --- | --- | --- |
| `/` | 主页图片列表 | 公开（后端控制未过审不可见） |
| `/about` | 关于页 | 公开 |
| `/add_picture` | 创建/修改图片（`?id=` 修改） | 公开入口，上传需登录 |
| `/add_picture/batch` | 批量创建图片 | 仅管理员（前端守卫 + 后端校验） |
| `/picture/:id` | 图片详情 | 公开 |
| `/user/login`、`/user/register` | 登录/注册 | 公开 |
| `/admin/userManage` | 用户管理 | 仅管理员 |
| `/admin/pictureManage` | 图片管理 | 仅管理员 |

权限守卫在 `src/access.ts`：首次导航先拉取登录用户；`/admin` 与 `/add_picture/batch` 仅管理员，否则提示并跳登录带 `redirect`。GlobalHeader 菜单按角色过滤（`/admin*` 仅管理员，“创建图片”所有人可见）。

## 七、设计规范（晴空云图 · 明亮）

- 主色 `#2E6BE6`、青色 `#35C4F0`、天空底 `#EAF6FF`、墨色文字 `#0E2A47`、次级文字 `#4D6480`
- 组件风格：白色圆角卡片（20px）、柔和阴影、玻璃拟态头部、浅色渐变背景
- 全局主题在 `BasicLayout.vue` 的 `a-config-provider`（colorPrimary / borderRadius / fontFamily）
- 页面规范：标题 + 卡片内容区；管理页复用“固定表头 + 表格内部滚动”模式（`useElementSize` + `scroll.y`）
- 移动端：375px 下两栏自动堆叠、表格横向滚动、无页面级横向溢出

## 八、关键技术约定与踩坑记录

1. **OpenAPI 生成**（`scripts/openapi.mjs`）：
   - `apiPrefix` 必须写成 `"'/api'"`（带引号），否则生成 `${/api}` 错误代码
   - 英文文件名通过 `hook.customFileNames` 配置（不要写在顶层），避免中文 tag 生成拼音文件名导致 import 失效
   - 依赖 `tslib`，缺失时先 `npm i -D tslib`
   - 生成的 `src/api/*` 已加入 ESLint ignore
2. **Long id 是字符串**：后端 Long 序列化为字符串（超出 JS 安全整数），前端一律直接传字符串，禁止 `Number(id)`，需要时用 `as unknown as number` 通过类型检查
3. **分页 total 是字符串**：`total.value = Number(res.data.data.total ?? 0)`，否则 antd 报 prop 类型警告
4. **图片 tags**：`PictureVO.tags` 是数组；`Picture.tags` 是 JSON 字符串，需 `JSON.parse` 并容错
5. **头像**：统一圆形 `a-avatar`，URL 为空/加载失败回退 `UserOutlined`；管理端编辑自己的资料后调用 `fetchLoginUser()` 刷新头部
6. **下载跨域**：file-saver 直接传 URL 会触发 CORS 控制台报错；优先用原生 `<a download>` 点击下载，失败再降级
7. **登录 redirect**：只接受 `/` 开头的内部路径；请求拦截器可能写入完整 URL，需过滤否则路由跳坏
8. **Vite 代理**：后端上下文路径是 `/api`，OpenAPI paths 不含前缀，代理 `/api` → `localhost:8123`
9. **上传接口**：`/picture/upload` 的 OpenAPI 未描述 file 字段，前端在组件里直接 `request('/api/picture/upload', { method:'POST', data: FormData })`（字段 `id?` + `file`）；URL 导入走 `/picture/upload/url`

## 九、联调环境与测试账号

- 后端：`http://localhost:8123`（需自行启动；`/health` 返回 `{"code":0,"data":"ok"}`）
- 管理员：`kimoju / 12345678`
- 普通用户：`kimo_test_20260811 / 12345678`（早期联调创建，可保留可删除）
- 测试图片资源：`node_modules/.tmp/upload-test.png`（由 logo 复制，可重新生成）
- 联调约定：测试产生的临时图片/用户使用后通过管理页删除，不留脏数据

## 十、协作沉淀（与新对话快速对齐）

- 全程使用**中文**交流
- 开发前先查 **Context7** 技术文档；页面设计尽量遵循 **frontend-design skill**（晴空云图风格、避免模板化）
- Vue 开发遵循 **vue-best-practices skill**（Composition API、SFC 顺序 script→template→style、组件拆分）
- 常规流程：先出 `<proposed_plan>` 供审批，再执行；简单增量可直接实现
- 浏览器验证：用 Playwright 操作 + 截图，截图交给 **luma image_understand** 做视觉检查
- 用户偏好：参考代码不必完全照搬，可基于审美改进，但要稳定易用
- 每个功能完成后跑 `type-check` / `lint` / `build` 并做浏览器实测

## 十一、当前状态与建议下一步

- 当前全部已实现功能均通过静态检查与浏览器联调；dev server 可能需要按上文命令重启
- 尚未开发（可作为后续方向）：
  - 图片详情页的完整版（如相关推荐、评论区、点赞收藏）
  - 图片“空间/容量”统计、会员/VIP 体系
  - 图片分享、外链管理
  - 图片颜色/主题分析、AI 能力接入
- 已知注意点：`/picture/upload` 的 OpenAPI 文档缺少 file 参数；Bing 批量抓取依赖后端外网可达性
