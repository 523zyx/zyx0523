# 个人作品展示网站 规划 Spec

## Why

本项目是《高级网页设计 I》三级项目（一人一题、独立完成），需交付一个可运行、可演示的完整网站，并按 20 项 × 5 分标准评分。当前仓库已有前端首页骨架、数据库自检页与后端基础框架，但缺少统一规划：页面清单、数据实体、接口清单、效果与动画、后台与仪表盘、LLM 方案、文档与发布流程均未确定，直接开发容易在“页面数、详情页 URL 传参、图表数据来源、鉴权拦截、文档完整性”等高频扣分点上返工。

本 Spec 只做规划，不写实现代码。

## What Changes

- 确定选题：**个人作品展示**，选题来源为**自拟题目**（对应评分项“页面相似度”走**原创原型**路线，先出原型稿再开发）。
- 确定端与路径：**PC 端**；**后端路径 A**（Node.js + Express + MySQL，端口 `9523`），前后端分离。
- 规划前台 **9 个页面**（8 个必选 + LLM 页），后台 **1 个多视图管理页**（仪表盘 + 3 实体管理），保留 `database.html` 作为数据库自检扩展页并说明用途。
- 设计 **4 个实体**（用户 / 作品 / 分类 / 评论），每表 ≥ 8 条有业务意义的测试数据（作品 12 条以上）。
- 规划前台 **14 个接口**（含列表、详情、搜索）+ 后台 **13 个接口**（3 实体 CRUD、搜索、分页、统计），统一响应 `{ code, msg, data }`。
- 规划 **8 个 JavaScript 效果**、**5 处动画**（canvas / transition / animation 全覆盖）。
- 规划登录注册与鉴权（bcryptjs 加密 + JWT token + 401 统一拦截）。
- 规划 **LLM 功能**：后端代理调用大模型，密钥只存 `backend/.env`，前端 `chat.html` 展示，请求与响应输出控制台。
- 工程规范补全：`readme.md` 重命名为 `README.md` 并补技术架构/数据库初始化/发布链接；提示词记录升级为“时间 | 提示词全文 | 模型 | 产出与修改说明”，≥ 10 条；接口文档与数据库文档补齐；提交前按 `学号-姓名-xxx` 命名导出。
- **BREAKING**：前端页面从现有“首页 + 数据库页”扩展为 9 页体系，首页 `index.html` 结构与导航需要按新信息架构重构；`readme.md` → `README.md`（Git 需显式改名提交）。

## Impact

- Affected specs：无（本仓库首次建立 Spec）
- Affected code：
  - 前端：`frontend/index.html`、`frontend/css/zhou_style.css`、`frontend/js/zhou_index.js`、新增各页面与脚本、`frontend/fonts/`（iconfont）、`frontend/images/`
  - 后端：`backend/app.js`、`backend/config/zhou_db.js`、`backend/routes/*`、`backend/controllers/*`、`backend/models/*`、`backend/.env`
  - 文档：`AGENTS.md`、`README.md`、`zhouyuxin_prompt.md`、`backend/zhou_interface.md`、`backend/zhou_database.md`
  - 数据库：`zhou_portfolio`（已创建，待建 4 张表）

## ADDED Requirements

### Requirement: 前台页面体系

系统 SHALL 提供 9 个前台页面，全部位于 `frontend/`，每页包含页头 / 主体 / 页脚，`viewport` 正确，引用同一主样式 `css/zhou_style.css`，文件头注释含姓名、学号、时间、大模型名称。

| # | 文件 | 页面名称 | 层级 | 必选 | 核心功能 |
|---|---|---|---|---|---|
| 1 | `index.html` | 首页 | 一级 | 是 | 个人信息区、轮播推荐位、分类 tab、最新作品列表（接口数据）、技能展示、页脚；canvas 粒子背景 |
| 2 | `list.html` | 作品列表 | 二级 | 是 | 分类筛选（tab + URL 参数）、卡片列表、分页、搜索入口、加载骨架 |
| 3 | `detail.html` | 作品详情 | 三级 | 是 | `detail.html?id=xx` + `URLSearchParams` 取 id 调详情接口；标题/封面/完整介绍/技术栈/完成时间/演示与仓库链接/浏览量/收藏/相关推荐/评论列表与提交 |
| 4 | `login.html` | 登录 | — | 是 | 用户名密码表单、正则校验、图形验证码、登录接口、token 存 localStorage、登录态保持 |
| 5 | `register.html` | 注册 | — | 是 | 用户名/密码/确认密码/邮箱/昵称，正则校验、用户名唯一性校验（失焦异步校验）、注册接口 |
| 6 | `profile.html` | 个人中心（我的） | — | 是 | 当前用户资料、我的收藏、浏览记录（localStorage + 接口）、资料修改、退出登录；未登录跳转登录页 |
| 7 | `search.html` | 搜索结果 | — | 是 | 关键词搜索接口、结果过滤、分页、搜索历史、无结果空状态 |
| 8 | `about.html` | 关于我 | — | 是 | 个人经历、技能说明、联系方式、站点说明（静态信息） |
| 9 | `chat.html` | AI 助手（LLM） | — | 是 | 对话界面、快捷问题、加载动画、请求与响应 `console.log`、密钥由后端代理 |
| + | `database.html` | 数据库自检（扩展） | — | 保留 | 输入账号密码测试 MySQL 连接，成功/失败提示；报告中作为“扩展技术与效果”说明 |

后台管理页单独计算，不计入上述页面数。

#### Scenario: 首页加载作品数据
- **WHEN** 用户访问 `/index.html`
- **THEN** 页面通过 `/api/works/list` 与 `/api/categories/list` 渲染最新作品与分类，不使用硬编码作品数据，控制台输出接口返回内容

#### Scenario: 详情页按 URL 传参加载
- **WHEN** 用户从列表页点击某作品，跳转 `detail.html?id=3`
- **THEN** 详情页用 `URLSearchParams` 解析 id，调用 `/api/works/detail?id=3`，渲染内容明显多于列表页展示的摘要，并展示相关推荐

#### Scenario: 未登录访问个人中心
- **WHEN** 未登录用户直接访问 `profile.html`
- **THEN** 页面检测无 token，跳转 `login.html` 并在控制台输出提示

### Requirement: 数据实体与测试数据

系统 SHALL 使用 MySQL 数据库 `zhou_portfolio`，建立 4 张以 `zhou_` 开头的表，每表插入 ≥ 8 条真实业务意义测试数据（作品 ≥ 12 条），建表与插入 SQL 按执行顺序记录到 `backend/zhou_database.md`，可据此在新机器重建。

| 表名 | 字段（主要） | 说明 |
|---|---|---|
| `zhou_users` | `id`, `username`(唯一), `password`(bcrypt), `nickname`, `email`, `avatar`, `role`(user/admin), `status`, `created_at` | 用户与管理员，≥ 10 条（含 2 个 admin） |
| `zhou_categories` | `id`, `name`, `description`, `sort_order`, `created_at` | 作品分类：前端页面、课程项目、UI 设计、工具作品等，≥ 8 条 |
| `zhou_works` | `id`, `title`, `cover`, `summary`, `content`, `category_id`, `tech_stack`, `tags`, `demo_url`, `repo_url`, `author_id`, `views`, `likes`, `status`, `created_at`, `updated_at` | 作品主数据，≥ 12 条，覆盖全部分类 |
| `zhou_comments` | `id`, `work_id`, `user_id`, `content`, `status`, `created_at` | 作品评论，≥ 12 条 |

关联关系：`zhou_works.category_id → zhou_categories.id`；`zhou_works.author_id → zhou_users.id`；`zhou_comments.work_id → zhou_works.id`、`zhou_comments.user_id → zhou_users.id`。

#### Scenario: 重建数据库
- **WHEN** 在新机器按 `backend/zhou_database.md` 顺序执行 SQL
- **THEN** 数据库、4 张表、全部测试数据可完整重建，页面接口可直接返回数据

### Requirement: 接口体系

系统 SHALL 提供统一前缀 `/api/`、统一响应 `{ "code": 0, "msg": "...", "data": ... }` 的接口（`code=0` 成功，非 0 失败，鉴权失败 `code=401`），全部记录到 `backend/zhou_interface.md`（路径、方法、请求参数、请求示例、响应示例、修改时间）。

前台 / 公共接口（14 个）：

| 接口 | 方法 | 路径 | 说明 |
|---|---|---|---|
| 作品列表 | GET | `/api/works/list?page=1&size=9&category=0` | 分页 + 分类筛选，返回 `list` 与 `total` |
| 作品详情 | GET | `/api/works/detail?id=3` | 单条完整作品，并累加浏览量 |
| 作品搜索 | GET | `/api/works/search?kw=网页&page=1&size=9` | 标题/摘要/技术栈关键词匹配 + 分页 |
| 相关推荐 | GET | `/api/works/recommend?id=3` | 同分类推荐 4 条 |
| 收藏/取消收藏 | POST | `/api/works/like` | 需 token，切换点赞状态 |
| 分类列表 | GET | `/api/categories/list` | 分类 + 各分类作品数 |
| 评论列表 | GET | `/api/comments/list?work_id=3` | 按作品查询评论 |
| 发表评论 | POST | `/api/comments/add` | 需 token |
| 用户登录 | POST | `/api/user/login` | 校验密码 + 验证码，返回 token 与用户信息 |
| 用户注册 | POST | `/api/user/register` | 用户名唯一性校验并创建用户 |
| 用户名查重 | GET | `/api/user/check?username=xx` | 注册页失焦校验 |
| 当前用户 | GET | `/api/user/profile` | 需 token |
| 修改资料 | PUT | `/api/user/profile` | 需 token |
| LLM 对话 | POST | `/api/llm/chat` | 后端代理大模型，密钥不暴露前端 |
| 图形验证码 | GET | `/api/captcha` | 返回 SVG/图片验证码与校验 key |
| 服务状态 | GET | `/api/health` | 已有，保留 |

后台接口（13 个，均需 token 且 `role=admin`）：

| 接口 | 方法 | 路径 |
|---|---|---|
| 作品列表 | GET | `/api/admin/works?page=1&size=10&kw=` |
| 新增作品 | POST | `/api/admin/works` |
| 修改作品 | PUT | `/api/admin/works/:id` |
| 删除作品 | DELETE | `/api/admin/works/:id` |
| 分类列表 | GET | `/api/admin/categories?page=1&size=10&kw=` |
| 新增分类 | POST | `/api/admin/categories` |
| 修改分类 | PUT | `/api/admin/categories/:id` |
| 删除分类 | DELETE | `/api/admin/categories/:id` |
| 用户列表 | GET | `/api/admin/users?page=1&size=10&kw=` |
| 新增用户 | POST | `/api/admin/users` |
| 修改用户 | PUT | `/api/admin/users/:id` |
| 删除用户 | DELETE | `/api/admin/users/:id` |
| 仪表盘统计 | GET | `/api/admin/stat/overview` |

#### Scenario: 未登录调用后台接口
- **WHEN** 请求头无有效 token 调用任一 `/api/admin/*`
- **THEN** 返回 `{ "code": 401, "msg": "未登录", "data": null }`，前端拦截并跳转登录页

#### Scenario: 响应格式统一
- **WHEN** 任意接口返回成功或失败
- **THEN** 均包含 `code` / `msg` / `data` 三个字段，前端统一按 `code` 判断

### Requirement: 登录、注册与鉴权

系统 SHALL 实现完整登录注册流程：

- 密码使用 `bcryptjs` 加密存储，数据库中不出现明文密码。
- 登录成功返回 JWT token（`jsonwebtoken`），token 存 `localStorage`，刷新页面保持登录；请求头 `Authorization: Bearer <token>`。
- 登录页提供图形验证码（`/api/captcha`），注册页做正则校验（用户名 4–16 位字母数字下划线、密码 ≥ 6 位、邮箱格式）。
- 后端统一鉴权中间件：`/api/admin/*` 校验 token 与 `role`；`/api/user/profile`、`/api/comments/add` 等需登录接口校验 token。
- 前端公共脚本 `js/zhou_common.js` 统一处理 `401` 与 token 读写。

#### Scenario: 密码错误登录
- **WHEN** 用户输入正确用户名与错误密码提交
- **THEN** 返回 `code=401/400` 与“用户名或密码错误”，页面提示且控制台 `console.error` 输出

#### Scenario: 后台直接输入 URL
- **WHEN** 未登录用户直接访问 `admin.html`
- **THEN** 页面立即跳转 `login.html`，不渲染任何后台数据

### Requirement: 后台管理与仪表盘

系统 SHALL 提供 `admin.html` 单页多视图后台：左侧导航 + 右侧内容区，通过 hash 切换视图。

- 视图：仪表盘、作品管理、分类管理、用户管理（评论管理可选）。
- 每个实体具备：列表、搜索（关键词）、分页、新增、编辑、删除，字段覆盖前台列表与详情的主要内容（作品含标题、封面、摘要、详情、分类、技术栈、演示链接等）。
- 仪表盘使用本地 `echarts.min.js`，绘制 ≥ 2 个图表：各分类作品数量（柱状/饼图）、近 7 天新增作品（折线）；数据全部来自 `/api/admin/stat/overview`，不写死。

#### Scenario: 新增作品后前台可见
- **WHEN** 管理员在后台新增一条作品并保存
- **THEN** 前台 `list.html` 与首页列表刷新后出现该作品

#### Scenario: 图表数据来自接口
- **WHEN** 打开仪表盘
- **THEN** Network 面板可见 `/api/admin/stat/overview` 请求，图表数值与该接口返回一致

### Requirement: JavaScript 效果与动画

系统 SHALL 实现 ≥ 8 个 JavaScript 效果：

| # | 效果 | 位置 | 触发方式 |
|---|---|---|---|
| 1 | 轮播图（自动播放 + 左右箭头 + 指示点） | 首页 | 定时器 + click |
| 2 | tab 选项卡（分类切换） | 首页、列表页 | click |
| 3 | 搜索过滤（输入即时过滤 + 回车跳转） | 列表页、搜索页 | input + keydown |
| 4 | 滚动监听（导航吸顶、滚动进度条、回到顶部） | 全站 | scroll |
| 5 | 本地存储（token、搜索历史、浏览记录、收藏） | 全站 | localStorage 读写 |
| 6 | 表单校验（登录/注册/后台表单） | 登录、注册、后台 | submit / blur |
| 7 | 分页组件（接口分页渲染） | 列表页、搜索页、后台 | click |
| 8 | 详情页交互（浏览量累加、收藏切换、评论提交） | 详情页 | click / submit |

系统 SHALL 实现 ≥ 5 处动画，覆盖 canvas、transition、animation 三类：

| # | 类型 | 动画 | 触发 | 时长/缓动 |
|---|---|---|---|---|
| 1 | canvas | 首页粒子网络背景（已有，复用） | 加载 + `requestAnimationFrame` | 持续 |
| 2 | transition | 作品卡片 hover 上浮、阴影、边框高亮 | hover | 0.35s cubic-bezier |
| 3 | animation | 首屏标题/信息卡淡入上升 | 页面加载 | 0.9s ease-out |
| 4 | animation | 轮播指示点呼吸、按钮光晕 | 自动 | 1.5–2.6s infinite |
| 5 | animation | 列表加载骨架 / 结果淡入 | 数据返回 | 0.5s ease |

#### Scenario: 动画不干扰使用
- **WHEN** 用户快速滚动或连续点击
- **THEN** 过渡流畅、不阻塞交互，`prefers-reduced-motion` 下降级为无动画

### Requirement: LLM 功能

系统 SHALL 提供 1 项可运行的 LLM 功能：**作品展示站点的 AI 助手**（回答“你会什么技术”“推荐一个适合新手的作品”“介绍某作品用了什么技术”等）。

- 前端 `chat.html` 提供对话界面、快捷问题、加载态；请求 `/api/llm/chat`，请求参数与返回结果 `console.log` 输出。
- 后端 `backend/controllers/zhou_llm_controller.js` 代理调用大模型（OpenAI 兼容接口），密钥、模型名写入 `backend/.env`（如 `LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL`），前端不出现任何密钥。
- 结合数据库：将作品标题/技术栈摘要作为上下文注入，使回答基于本站真实作品。
- 无密钥或调用失败时返回明确提示（`code` 非 0），页面给出降级文案，不影响演示。

#### Scenario: 提问作品推荐
- **WHEN** 用户在 `chat.html` 输入“推荐一个前端作品”
- **THEN** 后端携带本站作品上下文调用大模型，前端逐字/整段显示回答，控制台可见请求参数与响应

### Requirement: 静态资源与视觉规范

系统 SHALL：

- 图片、图标、字体全部本地存放；禁止任何 CDN 链接；禁止 Vue / React / jQuery / Bootstrap 等框架，仅允许本地 ECharts（与 `database.html` 相关 Supabase 可不用）。
- 本地 iconfont 图标使用 ≥ 3 处（导航、卡片、页脚、后台侧边栏）。
- 不使用带文字的截图充当页面图片，页面文字一律由 HTML + CSS 实现。
- 统一配色（深色玻璃拟态 + 青紫渐变）、字体、间距、圆角、阴影；布局使用 Flex/Grid，不使用 float。
- 至少 1 个页面高精度还原参考效果，或按原创原型实现——本项目走**原创原型**路线，需在开发前产出原型稿（`docs/prototype/`，PNG 或 HTML 高保真原型），报告附截图并说明“原型 vs 实现一致”。

#### Scenario: 无 CDN 检查
- **WHEN** 全仓库搜索 `http://` / `https://` 引用的 `src` / `href`
- **THEN** 仅存在文档、链接跳转（`demo_url`）等非资源引用，不存在 CDN 资源加载

### Requirement: 工程规范与文档

系统 SHALL 满足：

- 根目录 `AGENTS.md`（已存在，需补充前后端职责、接口与数据库规则）。
- 根目录 `README.md`（由 `readme.md` 更名）：项目概况、技术架构、目录结构、本地安装与运行步骤、数据库初始化方式、发布链接。
- 根目录 `zhouyuxin_prompt.md`：≥ 10 条记录，格式 `时间 | 提示词全文 | 大模型名称 | 产出与修改说明`，只追加不覆盖。
- `backend/zhou_interface.md`：全部接口含请求参数与响应示例。
- `backend/zhou_database.md`：建表 SQL（按执行顺序）、字段说明、测试数据 INSERT。
- 文件名与目录名全部英文；`.gitignore` 排除 `node_modules/`、`.env`、日志、`.trae/`、`.screenshots/`。
- 提交前导出：`24001010523-周雨欣-interface.md`、`24001010523-周雨欣-database.md`、`24001010523-周雨欣-prompt.md`、`24001010523-周雨欣.sql`。

#### Scenario: 报告可定位文档
- **WHEN** 教师在根目录查看
- **THEN** 可见 `AGENTS.md`、`README.md`、`zhouyuxin_prompt.md`，接口与数据库文档位置在 `README.md` 中有明确指引

### Requirement: Git 发布与提交规范

系统 SHALL 使用 Git 管理，推送至 GitHub / Gitee 公开仓库：

- 提交次数 ≥ 3 次（计划按阶段 ≥ 10 次），粒度与功能对应，禁止一次性 push。
- commit message 采用 Conventional Commits：`feat:` / `fix:` / `docs:` / `style:` / `refactor:` / `chore:`。
- 仓库不包含 `node_modules/`、`.env`、导出压缩包。

#### Scenario: 提交粒度
- **WHEN** 完成一个页面或一个接口模块
- **THEN** 单独提交一次，message 能说明本次变更范围

## 里程碑规划

| 阶段 | 内容 | 产出 |
|---|---|---|
| 阶段 0（本次） | 规划与原型：页面清单、实体、接口、原型稿 | 本 Spec、`docs/prototype/` 原型图 |
| 阶段 1 | 工程规范补全：`README.md` 更名与完善、`AGENTS.md` 补充、`.gitignore`、目录整理 | 规范文档提交 |
| 阶段 2 | 数据库：4 表建表 + 测试数据 + `zhou_database.md` | 可重建数据库的 SQL |
| 阶段 3 | 后端：统一响应、鉴权中间件、前台 14 接口、后台 13 接口、统计接口 | `zhou_interface.md` 同步 |
| 阶段 4 | 前台页面：首页 → 列表 → 详情 → 登录注册 → 个人中心 → 搜索 → 关于 | 8 个页面 + 效果动画 |
| 阶段 5 | 后台与仪表盘：3 实体 CRUD/搜索/分页 + ECharts 双图表 | `admin.html` |
| 阶段 6 | LLM：后端代理 + `chat.html` + 控制台输出 | 可运行 AI 助手 |
| 阶段 7 | 测试、发布、文档收尾、演示视频与报告 | 发布链接、视频、报告 |

## 风险与规避（对照指导书附录 A）

| 风险 | 规避措施 |
|---|---|
| 使用 CDN / 框架 | ECharts、iconfont 全部下载到本地；开发中全局搜索排查 |
| 详情页未 URL 传参 | 详情页统一 `URLSearchParams` 取 id，禁止写死 |
| 图表数据写死 | 图表只读 `/api/admin/stat/overview`，保留 Network 截图 |
| 未登录可进后台 | 页面入口与接口双层拦截，清 token 自测 |
| 提示词记录不足 10 条 | 每次指令后追加记录，含产出与修改说明 |
| 无关文件扣分 | `database.html` 在 README 与报告中说明为扩展功能；`.trae/`、`.screenshots/`、`node_modules/` 已忽略 |
| 汉字文件名 | 原型图、导出物一律英文名（导出物按 `学号-姓名-xxx` 规则） |
| 原型与实现不一致 | 先定原型，开发中按原型核对，报告附原型与实现对照截图 |
