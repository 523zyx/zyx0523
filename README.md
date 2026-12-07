# 个人作品展示网站

> 姓名：周雨欣　|　学号：24001010523　|　课程：高级网页设计 I（三级项目）
> 项目名称：个人作品展示　|　选题来源：自拟题目　|　所选端：PC 端　|　后端路径：路径 A（真实后端 + 真实数据库）

## 1. 项目概况

本站是一个用于展示个人简介、技能、学习经历与前端作品的网站。前台提供首页、作品列表、作品详情、搜索、登录注册、个人中心、关于我与 AI 助手页面；后台提供仪表盘与作品 / 分类 / 用户三个实体的增删改查；数据全部由 Express 接口与 MySQL 数据库驱动，不使用任何前端框架与 CDN 资源。

- 前台页面：9 个（首页 1 级、列表页 2 级、详情页 3 级、登录、注册、个人中心、搜索、关于、AI 助手）
- 后台页面：`admin.html` 单页多视图（仪表盘 + 3 个实体管理，单独计算）
- 前端接口：14 个（含列表、详情、搜索）；后台接口：13 个（含搜索、分页、统计）
- 登录鉴权：bcrypt 密码加密 + JWT token + 图形验证码
- 图表：ECharts（本地文件）绘制分类作品数量、近 7 天新增作品
- LLM：`chat.html` AI 助手，由后端代理调用大模型，密钥只保存在 `backend/.env`
- 扩展页：`database.html` 数据库连接自检页（输入账号密码测试 MySQL 连通性，属扩展技术演示）

## 2. 技术架构

| 层次 | 技术 | 说明 |
| --- | --- | --- |
| 表现层 | 原生 HTML5 + CSS3 + 原生 JavaScript（ES6+） | 禁止 Vue / React / jQuery / Bootstrap / UI 组件库 / CDN；允许本地 ECharts 与本地 iconfont |
| 数据层 | Node.js + Express（RESTful + MVC） | 接口统一 `/api/` 前缀，统一响应 `{ code, msg, data }` |
| 存储层 | MySQL | 数据库 `zhou_portfolio`，表名与字段均以 `zhou_` 开头 |
| 静态托管 | `express.static` | 托管 `frontend/` 目录，根路径即首页 `index.html` |
| 端口 | `9523` | 后端固定端口，支持跨域访问 |

前后端分离：前端只负责结构与交互，通过 `fetch` 调用接口取数；后端 `routes → controllers → models` 分层，`models` 只负责 SQL，`controllers` 负责参数校验与响应组装。

## 3. 目录结构

```text
zhouyuxin1/
├── AGENTS.md                     项目开发规则（命名、目录、代码风格、前后端职责）
├── README.md                     本文件：项目概况、架构、运行与数据库初始化
├── zhouyuxin_prompt.md           AI 提示词记录（时间 | 提示词全文 | 模型 | 产出与修改说明）
├── zhou_start.bat                一键启动后端（Windows）
├── docs/
│   └── prototype/                原创原型稿：zhou_prototype.html + 10 张页面原型图
├── frontend/                     前端（原生 HTML/CSS/JS）
│   ├── index.html                首页
│   ├── database.html             数据库连接自检页（扩展）
│   ├── css/zhou_style.css        全站主样式
│   ├── js/                       各页面脚本
│   ├── fonts/                    iconfont 图标文件（本地）
│   └── images/                   图片素材（本地）
└── backend/                      后端（Node.js + Express）
    ├── app.js                    服务入口
    ├── config/zhou_db.js         MySQL 连接池
    ├── routes/                   路由层
    ├── controllers/              控制器层
    ├── models/                   数据模型层（SQL）
    ├── zhou_interface.md         接口文档
    ├── zhou_database.md          数据库文档（建表 SQL + 测试数据，可据此重建）
    └── .env                      数据库凭据（已被 .gitignore 排除，禁止提交）
```

## 4. 本地安装与运行

环境要求：Node.js 18 以上（开发使用 v24.18.0）、MySQL 8、Git。

1. 安装后端依赖：

```bash
cd backend
cnpm i
```

若 `cnpm` 安装失败或超时，改用：

```bash
npm i
```

2. 配置数据库凭据，新建 `backend/.env`：

```
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_HOST=localhost
DB_NAME=zhou_portfolio
DB_PORT=3306
PORT=9523
JWT_SECRET=自定义的随机字符串
JWT_EXPIRES_IN=7d
```

3. 启动服务：

```bash
npm start
```

Windows 也可直接双击根目录的 `zhou_start.bat`（会自动进入 `backend/` 并在缺少依赖时安装）。

4. 浏览器访问：<http://localhost:9523>

## 5. 数据库初始化

1. 在 `backend/zhou_database.md` 中按顺序执行 SQL：先 `CREATE DATABASE zhou_portfolio`，再依次执行 4 张表的 `CREATE TABLE` 与测试数据 `INSERT`。
2. 表清单：`zhou_users`、`zhou_categories`、`zhou_works`、`zhou_comments`（后续按实际开发顺序追加）。
3. 也可用命令行导入导出文件（提交物中的 `24001010523-周雨欣.sql`）：

```bash
mysql -u root -p zhou_portfolio < 24001010523-周雨欣.sql
```

4. 自检：启动服务后访问 `/api/health`，`data.database` 为 `connected` 表示数据库连接正常。

## 6. 文档索引

| 文档 | 位置 | 内容 |
| --- | --- | --- |
| 项目规则 | `AGENTS.md` | 命名约定、目录约定、代码风格、前后端职责、接口与数据库规则 |
| 提示词记录 | `zhouyuxin_prompt.md` | 每次开发指令的时间、全文、模型与产出说明 |
| 接口文档 | `backend/zhou_interface.md` | 每个接口的路径、方法、请求参数、请求与响应示例 |
| 数据库文档 | `backend/zhou_database.md` | 建表 SQL、字段说明、测试数据，可据此完整重建 |
| 原型稿 | `docs/prototype/` | 原创原型 HTML 与 10 张页面原型图 |
| 开发规划 | `.trae/specs/plan-portfolio-course-project/` | spec / tasks / checklist 三份规划文档 |

提交前会将上述文档按 `24001010523-周雨欣-prompt.md`、`-interface.md`、`-database.md` 规则复制导出。

## 7. 发布链接

- GitHub 仓库：<https://github.com/523zyx/zyx0523>
- 在线访问地址：本地运行 `http://localhost:9523`（部署后补充）

## 8. 页面与技术路线说明

- 页面相似度评分项走**原创原型**路线：先按 `docs/prototype/zhou_prototype.html` 定稿视觉与信息架构，再按原型实现页面，报告中附原型图与实现图对照。
- 视觉统一采用深色玻璃拟态 + 青紫渐变，布局使用 Flex/Grid，不使用 float。
- 所有图片、图标、字体均存放于 `frontend/images/`、`frontend/fonts/`，无任何 CDN 引用。
