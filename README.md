# 云图库前端（kimo-pic-vue）

云图库（KIMOJU）是一个图片托管与管理平台的前端项目，基于 Vue 3 + Vite + TypeScript + Ant Design Vue 4 构建，视觉采用“晴空云图·明亮”风格。

![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)

## 功能特性

- **账号体系**：注册、登录、退出登录、登录态管理与全局权限守卫
- **图片上传**：本地文件上传（jpg/jpeg/png/webp/gif/bmp，≤2M）、URL 导入、管理员批量抓取创建
- **图片管理**：创建/修改图片、详情预览与下载、图片详情编辑/删除/分享/以图搜图
- **审核体系**：管理员审核通过/拒绝（可填原因）、按审核状态筛选
- **私有空间**：创建/编辑空间、我的空间、空间详情（容量进度条）、空间内图片上传与快捷管理、管理员空间管理、批量编辑（分类/标签/命名规则）
- **团队空间**：创建团队空间、侧边栏“我的团队”快捷入口、成员管理（添加/改角色/删除）、按角色控制空间与图片操作权限（管理员/编辑者/浏览者）
- **图片搜索**：属性搜索（关键词/标签/分类/时间/尺寸/格式）、以图搜图（全网相似图片 + 提取图片保存到私人空间）、按主色调颜色搜索
- **图片分享**：复制链接 + 二维码扫码，图片详情页与空间卡片操作栏均可分享
- **图片编辑**：上传后支持裁剪（自由/1:1/4:3/16:9/3:4/9:16）、90° 与任意角度旋转、放大缩小，编辑结果一键覆盖保存
- **协同编辑**：团队空间内基于 WebSocket 实时协同编辑图片，进入/退出编辑状态互斥、旋转缩放实时同步、断线自动重连并抢回编辑权，打开弹窗无人在编辑时自动进入；无编辑权限成员自动锁定入口
- **AI 扩图**：选择目标比例与 2/3 倍扩展，异步任务自动轮询，扩图结果一键应用保存
- **空间分析**：资源使用仪表盘、分类/标签/大小分布、上传趋势、空间使用排行（仅管理员），支持指定空间/公共图库/全部空间三种范围
- **后台管理**：用户管理、图片管理（含审核与缓存刷新）、空间管理（空间类别列与按类别搜索、固定表头 + 表格内部滚动）
- **列表性能优化**：首页走多级缓存分页接口；列表页优先展示缩略图、详情页使用原图；图片卡片标签单行省略 + 悬停查看完整标签，卡片高度统一
- **响应式**：桌面端与 375px 移动端适配

## 技术栈

- Vue 3.5（Composition API + `<script setup lang="ts">`）
- Vite 8、TypeScript
- Ant Design Vue 4 + @ant-design/icons-vue
- Vue Router 5、Pinia 4、Axios
- dayjs（日期处理）、vue3-colorpicker（颜色搜索）、vue-cropper（图片裁剪）
- 原生 WebSocket（团队空间图片协同编辑，经 Vite 代理 `/api` 转发）
- ECharts 5 + vue-echarts + echarts-wordcloud（空间分析图表）
- @umijs/openapi（根据后端 OpenAPI 自动生成 API 代码）
- ESLint + oxlint + Prettier

## 快速开始

环境要求：Node `^22.18.0 || >=24.12.0`；后端服务运行在 `http://localhost:8123`（后端需 Java 21，AI 扩图依赖环境变量 `ALIYUN_AI_API_KEY`，详见 PROJECT_STATE.md）。

```bash
npm install
npm run openapi          # 后端接口文档变更后重新生成 src/api
npm run dev -- --host 0.0.0.0 --port 5173 --strictPort
```

启动后访问 `http://127.0.0.1:5173`（`localhost` 与 `127.0.0.1` 均可）。

> 说明：开发环境通过 Vite 代理 `/cos` 访问腾讯云 COS 图片（避免 canvas 跨域污染），`/api` 代理已开启 WebSocket 转发（`ws: true`）；生产部署需在网关/nginx 上配置同样的 `/cos` 反向代理，并支持 WebSocket 升级。

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run type-check` | vue-tsc 类型检查 |
| `npm run lint` | ESLint + oxlint（带 --fix） |
| `npm run format` | Prettier 格式化 src |
| `npm run build` | 类型检查 + 生产构建 |
| `npm run openapi` | 从后端 OpenAPI 重新生成 API 代码 |

## 本地联调账号

- 管理员：`kimoju / 12345678`
- 普通用户：`kimo_test_20260811 / 12345678`

## 更多上下文

项目当前状态、技术约定与踩坑记录见 [PROJECT_STATE.md](./PROJECT_STATE.md)，新对话建议先阅读该文档。

## 开源协议

本项目基于 [MIT](./LICENSE) 协议开源。
