# AGENTS.md

## 项目结构与技术栈

- 前端：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接（supabase 和 echarts 除外）
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录；`fonts/` 存放 iconfont 图标文件（如果有）
- 后端：`backend/` 目录，Node.js + Express，RESTful + MVC 风格
  - 所有接口以 `/api/` 为前缀
  - 端口固定为 `9523`
  - 以 `express.static` 托管 `frontend/` 目录
  - 后端支持所有跨域访问
- 后端依赖安装：优先 `cnpm i 包名`；失败或超时则使用 `npm i 包名`
- 数据库：MySQL（与另一候选数据库二选一，另一个删除）
  - 凭据只写入 `backend/.env`，变量名：`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`
  - 凭据不得出现在代码或本文件中
  - `.env` 同时加入 `.gitignore`
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 `zhou_` 开头
- 每个文件头部包含注释块：

```
姓名：周雨欣 | 学号：24001010523 | 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}
```

## 记录文件（一律追加写入，禁止覆盖已有内容）

- `zhouyuxin_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称
- `backend/zhou_interface.md`：每次创建或修改接口后，追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
- `backend/zhou_database.md`：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 `INSERT`），要求仅凭此文件即可在新机器上完整重建数据库

## 接口响应约定

统一 JSON 响应格式：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code = 0` 表示成功，非 0 表示失败。

## 前端约定

- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外

## 目录约定

- 前端页面、样式、脚本、静态资源全部位于 `frontend/`：页面在根、样式在 `css/`、脚本在 `js/`、图标字体在 `fonts/`、图片在 `images/`
- 后端分层固定为 `backend/routes/`（路由）、`backend/controllers/`（控制器）、`backend/models/`（SQL 模型）、`backend/config/`（连接配置）、`backend/middlewares/`（鉴权等中间件）、`backend/utils/`（统一响应等公共工具）
- 文件名与目录名一律英文小写或首字母大写单词，禁止汉字与空格；首页固定为 `index.html`
- 原型、规划等非运行资源放 `docs/`，不放入 `frontend/` 或 `backend/`

## 前后端职责

- 前端只负责结构、样式与交互，不直连数据库，所有数据通过 `/api/` 接口获取
- 后端只返回 JSON 数据，不拼接 HTML；静态页面由 `express.static` 直接托管
- 路由层只做路径与中间件绑定；控制器负责参数校验、调用模型、组装统一响应；模型层只写 SQL，不处理 HTTP
- 鉴权统一由中间件完成，业务控制器内不重复校验 token

## 代码风格

- 缩进 2 个空格；语句结尾加分号；字符串统一使用单引号（HTML 属性使用双引号）
- 前端脚本使用 IIFE 或模块化包裹，避免污染全局；事件统一用 `addEventListener` 绑定
- 后端使用 `async/await` + `try/catch`，数据库操作必须释放连接
- 注释只写必要说明，使用中文；每个文件头部注释块不可省略
- CSS 使用 `zhou_` 前缀类名，禁止使用行内样式承载页面布局；布局优先 Flex/Grid

## 接口规则

- 风格接近 RESTful：`/api/资源/动作`，查询用 GET、新增用 POST、修改用 PUT、删除用 DELETE
- 统一响应：`{ "code": 0, "msg": "提示信息", "data": {} }`；`code=0` 成功、`401` 未登录、`404` 不存在、`500` 服务器错误
- 需要登录的接口从请求头读取 `Authorization: Bearer <token>`；`/api/admin/*` 还必须校验 `role = admin`
- 列表类接口统一支持 `page`、`size`，返回 `{ list, total, page, size }`
- 新增或修改接口后，必须同步追加到 `backend/zhou_interface.md`

## 数据库规则

- 表名、字段名统一使用 `zhou_` 前缀，小写下划线风格；字符集 `utf8mb4`，引擎 InnoDB
- 主键统一为 `id` 自增；每表包含 `created_at`，需要时增加 `updated_at`
- 关联字段以 `_id` 结尾并建立外键或索引；删除数据优先使用状态字段而非物理删除（后台删除除外）
- 每张表建立后必须插入至少 8 条有真实业务意义的测试数据
- 建表、改表、插入数据的 SQL 必须按执行顺序追加到 `backend/zhou_database.md`，保证可仅凭该文件重建数据库

## 交付与导出

- 交付导出件放项目根目录，命名固定：`24001010523-周雨欣-prompt.md`、`24001010523-周雨欣-interface.md`、`24001010523-周雨欣-database.md`、`24001010523-周雨欣-database.sql`
- 每次更新 `zhouyuxin_prompt.md`、`backend/zhou_interface.md`、`backend/zhou_database.md` 后，同步重新复制导出，保证交付件与源文档一致
- `-database.sql` 由 `backend/zhou_database.md` 中按执行顺序的 SQL 代码块汇总，必须能在新机器上一次导入并重建 5 张表与全部测试数据
- 演示视频、项目报告等非运行资源放 `docs/`，不放入 `frontend/` 或 `backend/`
- 提交信息使用 `feat:` / `docs:` / `refactor:` 前缀，按阶段拆分提交，禁止把凭据写入提交内容
