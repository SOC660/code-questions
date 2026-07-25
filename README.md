# 人员管理系统——组织架构可视化

基于 React + TypeScript 的人员信息展示与查询系统，支持组织架构拓扑图、标签筛选、上报链条查看。

## 功能特性

- **组织架构拓扑图** — SVG 渲染，支持滚轮缩放、拖拽平移、点击选中、自动适应屏幕
- **标签筛选** — 下拉多选标签，已选标签以 Chip 形式展示，可逐个移除，树形结构联动过滤
- **上报链条** — 点击人员节点，右侧显示从顶层到该人的完整汇报路径及直接下属
- **多视图** — 组织架构拓扑图、人员列表表格、标签管理卡片三种视图切换
- **亮暗主题** — 支持亮色 / 暗色主题一键切换
- **全中文** — 所有界面文字、数据均为中文
- **错误处理** — 加载中、加载失败、无匹配数据均有友好提示

## 技术栈

| 层 | 技术 |
|------|------|
| 前端 | React 18 + Vite + TypeScript |
| 图标 | Material Symbols (Google Fonts CDN) |
| 后端 | TypeScript + Web Standard API (Request/Response) |
| 运行时 | Node.js (可扩展至 Deno/Bun/CF Workers) |
| 数据库 | PostgreSQL |
| 网络请求 | 原生 fetch API（禁止 Axios 等第三方库） |

## 快速开始

### 环境要求
- Node.js >= 18
- PostgreSQL
- Python 3（可选，用于数据库初始化）

### 安装
```bash
npm install
```

### 初始化数据库
```bash
npm run seed
```
将 `data/mock-data.json` 中的 35 条人员数据写入 PostgreSQL。

### 启动项目
```bash
# 生产模式（从 PostgreSQL 读取数据）
npm run dev

# Mock 模式（从 JSON 文件读取数据，不需要数据库）
npm run dev:mock
```

| 地址 | 说明 |
|---------|------|
| http://127.0.0.1:8080 | 前端页面 |
| http://127.0.0.1:3000/api/persons | 后端 API |

## 项目结构

```
newtree/
├── data/
│   └── mock-data.json              # Mock 数据（唯一数据源，不在 src/ 内）
├── src/
│   ├── types/
│   │   └── index.ts                    # 共享类型定义 (Person, TreeData, ApiResponse)
│   ├── repositories/
│   │   ├── interfaces/
│   │   │   └── personRepository.ts       # 数据访问抽象接口
│   │   ├── mock/
│   │   │   └── mockRepository.ts         # Mock 实现（读取 JSON，无 fs 依赖）
│   │   └── postgres/
│   │       └── postgresRepository.ts     # PostgreSQL 实现
│   ├── services/
│   │   ├── request.ts                  # 原生 fetch 统一封装
│   │   └── personService.ts            # API 调用层
│   ├── hooks/
│   │   └── usePersonData.ts            # 数据获取 Hook
│   ├── utils/
│   │   └── tree.ts                      # 纯函数：树形构建、筛选、布局计算
│   ├── components/
│   │   ├── OrgChart.tsx                 # SVG 拓扑图组件（缩放/拖拽/点击）
│   │   └── ChainPanel.tsx               # 上报链条面板
│   ├── App.tsx                           # 主布局（侧栏 + 拓扑图 + 链条面板）
│   ├── main.tsx                         # React 入口
│   ├── index.css                        # 全局样式（亮暗主题 CSS 变量）
│   └── server.ts                        # 后端服务（Web Standard API + Node 适配器）
├── seed.ts                              # 数据库初始化脚本
├── index.html                           # HTML 入口
├── vite.config.ts                        # Vite 配置（代理、端口）
├── tsconfig.json                        # TypeScript 配置（前端）
├── tsconfig.server.json                 # TypeScript 配置（后端）
└── package.json
```

## 架构设计

### 数据访问层解耦

```
data/mock-data.json             # 唯一数据源（外部资源，不在 src/ 内）
    │
    ├── seed.ts                  # 读 JSON → 写 PostgreSQL（ESM import，无 fs 依赖）
    │
    ├── MockPersonRepository     # ESM import JSON（无 fs，运行时无关）
    │       └── PersonRepository 接口
    │
    └── PostgresPersonRepository # 通过 pg 库读取数据库
            └── PersonRepository 接口
                    │
            server.ts（--mock 参数切换）
```

通过命令行参数切换数据源，业务代码零改动。

### 组件职责分离

| 层 | 职责 | 示例 |
|------|--------|------|
| 组件 | 渲染 + 事件分发 | OrgChart.tsx, ChainPanel.tsx |
| Hooks | 数据获取 + 状态管理 | usePersonData.ts |
| Utils | 纯函数计算 | tree.ts (构建/筛选/布局) |
| Services | API 调用 | personService.ts, request.ts |
| Repositories | 数据访问 | PersonRepository 接口 |

### 运行时兼容性

后端核心请求处理函数 `handleFetch()` 仅使用 Web Standard API：
- `Request` / `Response` 对象
- `URL` 路由解析
- `Headers` CORS 处理

Node.js 适配器（`http.createServer` 桥接）与核心逻辑分离，部署到 Deno/Bun/CF Workers 时只需替换适配器层。

## 数据模型

```typescript
interface Person {
  id: string;           // 唯一标识
  name: string;         // 姓名
  title?: string;       // 职位/职称
  superiorId?: string;  // 上级 ID（顶层为空）
  tags: string[];       // 标签数组
}
```

内置 35 条中文 Mock 数据，涵盖 5 个部门、5 层架构。

## 命令一览

| 命令 | 说明 |
|---------|------|
| `npm install` | 安装依赖 |
| `npm run seed` | 初始化数据库（读取 JSON 写入 PostgreSQL） |
| `npm run dev` | 启动项目（生产模式，从数据库读取） |
| `npm run dev:mock` | 启动项目（Mock 模式，从 JSON 读取，无需数据库） |
| `npm run build` | 构建生产版本 |
