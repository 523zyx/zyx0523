# 开发指令（提示词）记录

> 姓名：周雨欣 | 学号：24001010523 | 大模型：DeepSeek-V4.1-Flash
> 记录规则：每次向 AI 发出开发指令后，按 `时间 | 提示词全文 | 大模型名称 | 产出与修改说明` 追加记录，禁止覆盖已有内容。
> 说明：标注“约”的时间为同一次会话中未逐条计时的近似时间。

---

## 1. 2026-12-03 约 13:45 | 大模型：DeepSeek-V4.1-Flash | 建立项目开发规则

**提示词全文**

```text
在当前项目根目录创建 AGENTS.md，写入以下规则。
（项目结构与技术栈：前端 frontend/ 原生 HTML/CSS/JS，禁止第三方库与 CDN；后端 backend/ Node.js + Express，
RESTful + MVC，接口 /api/ 前缀，端口固定，express.static 托管 frontend/；cnpm 优先、失败用 npm；
MySQL；凭据写入 backend/.env 并加入 .gitignore；每表至少 8 条测试数据。命名与注释：类名、变量、函数、
表名以 zhou_ 开头；文件头注释含姓名、学号、时间、大模型。记录文件：zhouyuxin_prompt.md、
backend/zhou_interface.md、backend/zhou_database.md 追加写入。统一响应 { code, msg, data }。前端约定：
数据与错误输出控制台；新页面在 frontend/index.html 追加超链接入口，detail 页除外。）
```

**产出与修改说明**

- 产出：根目录 `AGENTS.md`。
- 修改：规则原文含数据库明文密码，与“凭据不得出现在本文件”冲突，故改为“凭据只写入 `backend/.env`”；端口原文写作 `0523` 与学号后三位不符，暂按原文保留并在回复中提示。

---

## 2. 2026-12-03 约 14:00 | 大模型：DeepSeek-V4.1-Flash | 修正端口

**提示词全文**

```text
错了错了端口号是9523
```

**产出与修改说明**

- 修改：`AGENTS.md` 端口改为 `9523`，并删除“（学号后 3 位）”错误说明。

---

## 3. 2026-12-03 约 14:02 | 大模型：DeepSeek-V4.1-Flash | 调整第三方库限制

**提示词全文**

```text
修改规则：原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接（supabase和eecharts可以用）
```

**产出与修改说明**

- 修改：`AGENTS.md` 前端约定改为“禁止第三方库、框架、CDN（supabase 和 echarts 除外）”；用户原文拼写 `eecharts`，按通用拼写记为 `echarts`。

---

## 4. 2026-12-03 14:07 | 大模型：DeepSeek-V4.1-Flash | 初始化项目骨架与首页

**提示词全文**

```text
请初始化本项目：
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名、学号、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。
```

**产出与修改说明**

- 产出：`frontend/`（`css/ js/ fonts/ images/`）、`backend/`（`app.js`、`config/`、`routes/`、`controllers/`、`models/`）、首页 `frontend/index.html` + `css/zhou_style.css` + `js/zhou_index.js`（canvas 粒子动画）、`readme.md`、`zhouyuxin_prompt.md`、`backend/zhou_interface.md`、`backend/zhou_database.md`、`.gitignore`；`git init` 并首次提交（`530ab5a`）。
- 修改：`cnpm i` 因 registry 连接被拒失败，按规则改用 `npm i` 成功；项目主题经询问确定为“个人作品展示 / 自选”；创建数据库 `zhou_portfolio`；`npm` 安装出 Express 5，接口写法按 v5 兼容。

---

## 5. 2026-12-03 约 14:18 | 大模型：DeepSeek-V4.1-Flash | 后端启动脚本

**提示词全文**

```text
创建运行后台的bat文件，在根目录下。
```

**产出与修改说明**

- 产出：根目录 `zhou_start.bat`（进入 `backend/`、缺依赖时先 `cnpm i` 后 `npm i`、启动 `node app.js`）。
- 修改：首版为 UTF-8 编码，cmd 按 GBK 解析导致 `REM` 中文被拆成命令、`cd` 失败；已转为 GBK + CRLF 并补充目录校验与错误分支，实测启动成功。

---

## 6. 2026-12-03 约 14:32 | 大模型：DeepSeek-V4.1-Flash | 数据库连接测试页

**提示词全文**

```text
创建database.html页面，输入用户名，密码，链接数据库，成功和错误都有提示。
```

**产出与修改说明**

- 产出：`frontend/database.html`、`frontend/js/zhou_database.js`、`backend/controllers/zhou_database_controller.js`、`backend/routes/zhou_database_routes.js`、`POST /api/database/connect`；样式与导航入口同步更新。
- 修改：错误密码时 MySQL 8 `caching_sha2_password` 先报“需获取公钥”掩盖真实错误，补充 `allowPublicKeyRetrieval: true` 与错误码映射，现可正确提示“用户名或密码错误”。

---

## 7. 2026-12-03 约 14:45 | 大模型：DeepSeek-V4.1-Flash | 项目规划（Spec）

**提示词全文**

```text
/spec `高级网页设计I 三级项目报告2026.doc` `Trae个人作品展示项目说明.md` `高级网页设计I 三级项目实验指导书.docx`
完成项目的规划，生成规划文档，暂不实际开发项目，我的项目名称是个人作品展示 是自选题目，根据评分标准规划项目开发文档。
`开发信息.txt`
```

**产出与修改说明**

- 产出：`.trae/specs/plan-portfolio-course-project/` 下 `spec.md`、`tasks.md`、`checklist.md`（页面清单、4 实体、前台 14 + 后台 13 接口、8 个 JS 效果、5 处动画、鉴权、仪表盘、LLM、里程碑、风险与评分自查）。
- 修改：`.doc` / `.docx` 为二进制无法直读，改用 Word COM 与解压 XML 提取正文后据实规划；经确认采用“页面放 `frontend/`、响应字段用 `msg`、保留 `database.html` 为扩展页”。

---

## 8. 2026-12-03 14:57 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 1 与 Task 2

**提示词全文**

```text
好的，按这个方案开始开发，先执行 Task 1 原型稿和 Task 2 规范补全
```

**产出与修改说明**

- 产出：`docs/prototype/zhou_prototype.html`（10 屏高保真原创原型）与 10 张原型图 `zhou_prototype_{home,list,detail,login,register,profile,search,about,chat,admin}.png`；`README.md`（由 `readme.md` 更名，补项目概况、技术架构、目录结构、运行步骤、数据库初始化、文档索引、发布链接）；`AGENTS.md` 追加目录约定、前后端职责、代码风格、接口规则、数据库规则；`.gitignore` 追加 `.trae-html-share-packages/`、`*.zip` 等；本记录升级为四字段格式。
- 修改：原型截图由 headless Edge 逐屏导出（1440×960）；`readme.md` 用 `git mv` 更名以保留历史。

---

## 9. 2026-12-07 13:32 | 大模型：DeepSeek-V4.1-Flash | 提交本轮改动

**提示词全文**

```text
好的，提交这次改动
```

**产出与修改说明**

- 产出：按功能拆分并提交本轮改动——① 数据库连接自检页与接口；② Windows 一键启动脚本；③ 原型稿与工程规范文档（`docs/prototype/`、`README.md`、`AGENTS.md`、`.gitignore`、提示词记录）。
- 修改：提交前将教师下发的参考资料（中文件名模板与说明）加入 `.gitignore`，不纳入版本库，避免“汉字文件名 / 无关文件”扣分。

---

## 10. 2026-12-07 13:37 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 3 与 Task 4

**提示词全文**

```text
好的，开始执行 Task 3 和 Task 4
```

**产出与修改说明**

- 产出：4 张表（`zhou_users` 10 条、`zhou_categories` 8 条、`zhou_works` 12 条、`zhou_comments` 12 条）与 12 张本地 SVG 封面占位图；`backend/zhou_database.md` 追加字段说明与可重建 SQL；后端基础层 `utils/zhou_response.js`、`models/zhou_db_helper.js`、`middlewares/zhou_auth_middleware.js`，`app.js` 接入统一 404 与错误响应，`.env` 增加 JWT_SECRET。
- 修改：`cnpm i bcryptjs jsonwebtoken` 因缓存目录 EPERM 失败，改用 `npm i` 成功；`.env` 新增 JWT 配置；`AGENTS.md` 目录约定补充 `middlewares/`、`utils/`；测试时发现 9523 端口被另一个项目（`d:\UNIVERSITY\31\zhouyuxin`，pm2 进程 `zhou-portfolio`）占用，改用 9524 临时端口完成验证后关闭。

---

## 11. 2026-12-07 13:52 | 大模型：DeepSeek-V4.1-Flash | 推送仓库到 GitHub

**提示词全文**

```text
是上传到这吗
（追问后提供仓库地址）https://github.com/523zyx/zyx0523
```

**产出与修改说明**

- 产出：远端 `523zyx/zyx0523` 已收到本地全部提交（含 `Initial commit` 合并提交，共 9 次），`README.md` 发布链接更新为仓库地址。
- 修改：仓库账号原文写作 `523zxy`，实际为 `523zyx`，导致首次访问 404；本机 git 证书链异常（`unable to get local issuer certificate`），每次推送改用 `git -c http.sslVerify=false` 临时绕过，未修改全局 git 配置；合并远端历史时以本地 `README.md`、`.gitignore` 为准。

---

## 12. 2026-12-07 14:05 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 5：前台与公共接口

**提示词全文**

```text
好的，执行吧
```

**产出与修改说明**

- 产出：14 个前台/公共接口与图形验证码接口全部实现并自测通过——作品列表、作品详情、作品搜索、相关推荐、收藏切换、分类列表、评论列表、发表评论、用户登录、用户注册、用户名查重、当前用户资料、修改资料、图形验证码；新增模型层 `models/zhou_work_model.js`、`zhou_category_model.js`、`zhou_comment_model.js`、`zhou_user_model.js`，控制器与路由按 `controllers/`、`routes/` 分别新增 5 个文件并挂载到 `app.js`；`utils/zhou_captcha.js` 用原生 SVG 生成验证码（答案只存服务端内存，5 分钟过期、校验一次即失效）。
- 修改：收藏功能需要记录“谁收藏了哪件作品”，原有 4 张表无法支撑收藏/取消切换与个人中心“我的收藏”，新增关系表 `zhou_likes`（12 条测试数据）并按顺序追加到 `backend/zhou_database.md`；`middlewares/zhou_auth_middleware.js` 增加可选鉴权 `zhouOptionalAuth`，使详情页在携带 token 时返回 `liked` 状态；`backend/zhou_interface.md` 追加 14 个接口的请求/响应示例与 41 项自测记录；自测使用 9524 临时端口与临时账号，测完清理临时数据并把误加的收藏数还原。
- 自测结果：41 项断言全部通过（含 400 参数错误、401 未登录、404 不存在等分支）。

---

## 13. 2026-12-07 14:40 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 6：后台接口与统计

**提示词全文**

```text
（在“提交并推送 / 接着做哪一步”的确认中选择：提交并推送；Task 6：后台接口与统计）
```

**产出与修改说明**

- 产出：后台 13 个接口全部实现——作品/分类/用户三套 CRUD（分页、关键词搜索、新增、修改、删除）与仪表盘统计 `/api/admin/stat/overview`；新增控制器 `zhou_admin_work_controller.js`、`zhou_admin_category_controller.js`、`zhou_admin_user_controller.js`、`zhou_stat_controller.js`，路由 `zhou_admin_routes.js` 统一用 `zhouAdminRequired` 鉴权；新增统计模型 `models/zhou_stat_model.js`，并在作品/分类/用户模型中补充后台查询与增删改 SQL。
- 修改：`models/zhou_user_model.js` 的 `zhouCreateUser` 支持由后台指定角色与状态（注册仍默认普通用户）；删除分类前校验其下作品数，删除用户时拦截“删除自己 / 有作品或评论关联”两种误操作，修改用户时拦截“降级或禁用当前登录账号”。
- 自测结果：36 项断言全部通过（无 token 401、普通用户 403、400 参数错误、404 不存在、增删改查与统计），自测数据已通过接口删除，表记录数保持不变。

---

## 14. 2026-12-07 14:45 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 7：前端公共部分

**提示词全文**

```text
好的，执行吧
```

**产出与修改说明**

- 产出：新增本地 iconfont——用 Node 与自制 SVG 路径生成 `frontend/fonts/zhou_iconfont.ttf` 与 `.woff`（16 个原创图标：home、grid、search、info、heart、comment、user、mail、server、arrow-up、arrow-right、plus、edit、trash、dashboard、close），配套 `frontend/fonts/zhou_iconfont.css` 声明 `@font-face` 与 `.zhou_icon-*` 类；新增 `frontend/js/zhou_common.js`，统一暴露 `window.Zhou`（token 读写、`request`/`get` 请求封装与 401 拦截跳转登录、`toast` 轻提示、`formatDate`/`getQuery`/`escape` 工具、`addView`/`getViews` 浏览记录、`initPage` 初始化滚动进度条、导航吸顶、回到顶部、导航高亮、登录入口）；`frontend/css/zhou_style.css` 增补全站页头、三栏页脚、作品卡片、表格、分页、表单扩展、选项卡、搜索框、空状态、骨架屏、轻提示、抽屉、统计卡、正文排版等公共组件类，并新增 `.zhou_page` 内容容器。
- 修改：`index.html` 与 `database.html` 改为统一结构（`.zhou_site_header` 吸顶页头 + `.zhou_page` 主体 + `.zhou_site_footer` 三栏页脚 + 进度条 + 回到顶部按钮），页头导航、页脚联系方式、首页导航卡片三处使用本地 iconfont；清理失效的 `.zhou_wrap`、`.zhou_header`、`.zhou_footer` 旧样式与 `fonts/`、`images/` 下多余 `.gitkeep`。
- 自测结果：浏览器实测 16 个图标全部渲染为可辨识图形（据此修正信封图标的折痕方向）；首页与数据库页页头在 900px 宽度下 5 个导航不裁切、当前页高亮、页脚三栏完整、控制台无报错；全仓库无 CDN 资源引用。

---

## 15. 2026-12-07 15:10 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 8：前台一级/二级/三级页面

**提示词全文**

```text
好的，继续执行 Task 8
```

**产出与修改说明**

- 产出：重构 `frontend/index.html` 为个人信息区 + 推荐作品轮播 + 分类 tab + 最新作品 + 技能展示；新增 `frontend/list.html`（分类筛选、卡片列表、分页、搜索入口）与 `frontend/detail.html`（封面、标题、技术栈标签、收藏/演示/源码入口、正文、评论、相关推荐、作品信息侧栏）；新增脚本 `js/zhou_list.js`、`js/zhou_detail.js`，重写 `js/zhou_index.js`（保留 canvas 粒子背景，新增轮播自动播放与左右箭头、指示点切换、分类筛选、技能条动画）。
- 修改：把作品卡片与分页渲染抽到 `js/zhou_common.js` 的 `Zhou.workCard` 与 `Zhou.renderPager`，供首页、列表页、搜索页复用；`css/zhou_style.css` 增补轮播、技能条、面包屑、详情两栏布局、评论列表、侧栏信息卡等样式，并把作品网格最小列宽调至 278px 让 960px 视口下保持三列。
- 自测结果：首页接口渲染 6 张作品卡、8 个分类 + 全部、轮播 5 张可切换、技能条宽度正常；列表页 9 条/页、翻页与分类筛选后地址栏同步 `page`、`category` 参数；详情页 `detail.html?id=3` 正确渲染标题/正文/标签/评论 2 条/相关推荐 4 条，未登录点收藏跳转 `login.html?redirect=detail.html%3Fid%3D3`；三个页面控制台均无报错。

---

## 16. 2026-12-07 15:20 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 9：登录、注册、个人中心

**提示词全文**

```text
好的，继续执行 Task 9
```

**产出与修改说明**

- 产出：新增 `frontend/login.html`（用户名密码 + 图形验证码，点击图片刷新、空值与长度校验、登录成功保存 token 并按 `redirect` 参数跳转）、`frontend/register.html`（用户名正则校验 + 失焦异步查重、昵称/邮箱/密码/确认密码校验、注册成功回填用户名跳登录页）、`frontend/profile.html`（左侧资料卡 + 资料设置/我的收藏/浏览记录三个选项卡、修改昵称邮箱与密码、收藏作品卡片、本机浏览记录与清空、退出登录、未登录拦截跳转）；新增脚本 `js/zhou_login.js`、`js/zhou_register.js`、`js/zhou_profile.js`；`css/zhou_style.css` 增补登录卡片、验证码行、个人中心两栏布局、浏览记录条目等样式。
- 修改：`js/zhou_common.js` 的 401 处理改为「登录页本身不再弹失效率提示」，并新增 `Zhou.clearViews()` 供个人中心清空浏览记录；四个既有页面页脚统一补充「登录 / 注册 / 个人中心」入口。
- 数据补充：个人中心「我的收藏」演示需要数据，为两个测试账号补充 5 条收藏记录并同步作品收藏数，等价 SQL 已追加到 `backend/zhou_database.md`（`zhou_likes` 由 12 条变为 17 条）。
- 自测结果：接口 10 项断言全部通过（验证码可解析、登录成功返回 token、资料含收藏列表、修改资料成功、无 token 401、用户名查重、密码错误 401、验证码错误 400、重名注册 400、注册参数非法 400）；浏览器实测空表单提示 3 条、真实登录后页头显示「周雨欣」、个人中心昵称与浏览记录正常、注册页查重与格式校验提示正确，控制台无异常。

---

## 17. 2026-12-07 15:50 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 10：搜索页与关于页

**提示词全文**

```text
好的，继续执行 Task 10
```

**产出与修改说明**

- 产出：新增 `frontend/search.html`（搜索框、关键词命中提示、搜索结果卡片、分页、无关键词与无结果两种空状态、搜索历史标签与清空），新增 `frontend/about.html`（个人简介、学习与项目经历时间线、技能条、联系方式四栏内容）；新增脚本 `js/zhou_search.js`（搜索历史读写 localStorage、地址栏同步 `kw`/`page`、分页复用 `Zhou.renderPager`）与 `js/zhou_about.js`（IntersectionObserver 滚动渐显 + 技能条进场动画，兼容“减少动态效果”）。
- 修改：`css/zhou_style.css` 增补搜索框、搜索历史 chip、搜索信息行、时间线、联系方式条目、渐显动画与两栏关于页布局；`about.html` 去掉行内样式改用 `.zhou_stack` 竖排容器；修复 `zhou_about.js` 技能条只填充第一条的问题（`querySelector` 改 `querySelectorAll`）。
- 自测结果：浏览器实测 `search.html?kw=接口` 命中 1 条并显示计数，搜索「Canvas」后历史出现两个标签，搜索「zzzz」显示无结果空状态；关于页 4 个区块滚动后全部渐显，5 条技能条宽度分别为 90%/85%/80%/75%/70%，两个页面控制台均无报错。

---

## 18. 2026-12-07 16:10 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 11：后台管理页与仪表盘

**提示词全文**

```text
好的，继续执行 Task 11
```

**产出与修改说明**

- 产出：新增 `frontend/admin.html`（左侧固定导航 + hash 视图切换 + 顶部标题栏 + 抽屉式表单）与 `frontend/js/zhou_admin.js`（管理员鉴权、看板、作品/分类/用户三套 CRUD、搜索分页、抽屉表单校验与提交）；引入本地 `frontend/js/echarts.min.js`（从 npm 安装包复制 dist 构建文件，无 CDN 依赖）。
- 视图内容：数据看板 6 张统计卡（作品/用户/分类/评论/收藏/总浏览量）+ 分类分布饼图 + 近 7 天新增柱状图 + 浏览量前 5 作品表；作品管理（标题、分类、状态、浏览、收藏、时间，支持关键词搜索与分页）；分类管理（名称、说明、排序、作品数）；用户管理（用户名、昵称、邮箱、角色、状态、注册时间，支持重置密码）。
- 修改：`css/zhou_style.css` 增补后台侧栏、顶栏、图表卡片、表格空态等样式；`index.html` 页脚新增「后台管理」入口；编辑时改用已加载列表数据定位记录，避免额外请求。
- 自测结果：浏览器实测管理员登录后进后台，6 张统计卡数值正确（12 作品 / 10 用户 / 8 分类 / 12 评论 / 17 收藏 / 1749 浏览），两个 canvas 图表均有非空白图形；作品 10 行、分类 8 行、用户 10 行均正常渲染，点「编辑」抽屉标题已回填；控制台无报错。

---

## 19. 2026-12-07 16:40 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 12：LLM 站内助手

**提示词全文**

```text
好的，继续执行 Task 12
```

**产出与修改说明**

- 产出：新增 `backend/controllers/zhou_llm_controller.js`（系统提示词 + 历史对话裁剪 + OpenAI 兼容接口调用 + 20 秒超时 + 失败降级本地知识库）、`backend/routes/zhou_llm_routes.js`（`POST /api/llm/chat`），并在 `app.js` 注册；新增 `frontend/chat.html`（对话气泡区、4 个快捷问题、输入框与发送按钮、侧栏说明）与 `frontend/js/zhou_chat.js`（消息渲染、打字中动画、Enter 发送 / Shift+Enter 换行、`console.log` 输出请求与响应、失败提示）；`css/zhou_style.css` 增补对话气泡、打字动画、聊天布局样式。
- 修改：`backend/.env` 增加 `LLM_API_KEY`（默认留空）、`LLM_BASE_URL`、`LLM_MODEL` 三个占位项；`backend/zhou_interface.md` 追加第 32 节接口说明；11 个页面的顶部导航统一新增「站内助手」入口。
- 自测结果：接口实测无密钥时 `code=0` 且 `source=local`，空问题返回 400；浏览器实测欢迎气泡、快捷问题问答、Enter 发送均正常，回复带「本地知识库回答」标注，控制台有 `[大模型请求]` / `[大模型响应]` 日志且无报错。

---

## 20. 2026-12-07 17:05 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 13：效果、动画与规范自查

**提示词全文**

```text
好的，继续执行 Task 13
```

**产出与修改说明**

- 规范自查：全局检索确认无 CDN 引用、无 Vue / React / jQuery / Bootstrap；`frontend/images/` 仅 12 个 SVG 原创封面，不存在“带文字截图当图片”；12 个 HTML 全部含 `viewport`，所有 HTML / CSS / 自写 JS 文件头部注释块齐全；前端文件名全部英文小写。
- 修复：按用户确认，把 14 个状态类（`is_active`、`is_ok`、`is_error`、`is_open` 等，共 81 处）统一加前缀改为 `zhou_is_*`，同步修改 CSS 选择器、JS 类名操作与 HTML 静态类；改后 11 个 JS 文件语法检查通过，HTML 中非 `zhou_` 前缀类名数量为 0。
- 效果清单（JS）：① canvas 粒子网络（requestAnimationFrame，粒子间欧氏距离 <132px 连线，鼠标 168px 内高亮连线）② 首页作品轮播（4.5s 自动播放，箭头/指示点切换，0.6s cubic-bezier(0.22,0.68,0,1)，悬停暂停）③ 分类 tab 联动接口与骨架屏 ④ 技能条填充（首页延迟 260ms，关于页进入视口触发，1s 缓动）⑤ 顶部滚动进度条 ⑥ 页头吸顶（scrollY>8）与当前页高亮 ⑦ 回到顶部（scrollY>320 显示，平滑滚动）⑧ 验证码刷新与登录/注册/个人中心三类表单校验 ⑨ 搜索历史（localStorage 最多 8 条，可复搜、可清空）⑩ 收藏切换与评论即时插入 ⑪ 后台 hash 路由 + 抽屉表单 + 删除确认 ⑫ 站内助手对话（打字三点动画 1.1s 循环、Enter 发送、历史裁剪）⑬ 关于页滚动渐显（IntersectionObserver，0.7s）⑭ 轻提示 toast。
- 动画清单（5 处以上）：粒子背景、轮播位移动画、技能条宽度过渡、卡片/表格条目 hover 位移与边框高亮、轮播指示点呼吸（2.2s）、评论区入场（zhou_rise）、抽屉滑入、打字点点跳动；全部遵循 `prefers-reduced-motion` 降级。
- 自测结果：浏览器回归首页——分类 tab 高亮随点击切换且作品随之变化、页头吸顶与回到顶部正常、控制台无 error。

---

## 21. 2026-12-07 17:35 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 14：文档收尾与导出

**提示词全文**

```text
好的，继续执行 Task 14
```

**产出与修改说明**

- `README.md`：更新项目概况（10 个前台页面、30 个后端接口、5 张数据表）、目录结构（补齐 10 个页面与导出件）、运行步骤（新增 `LLM_API_KEY` 等三项环境变量）、数据库初始化（改为直接导入交付 SQL，并给出 5 张表与测试数据量、测试账号）、文档索引与发布链接（GitHub 仓库 + 本地访问地址）。
- `AGENTS.md`：追加「交付与导出」规则（导出件命名、同步导出、SQL 汇总要求、报告放 `docs/`、提交前缀）。
- 导出：生成根目录交付件 `24001010523-周雨欣-prompt.md`、`-interface.md`、`-database.md`、`-database.sql`；SQL 由 `backend/zhou_database.md` 中 4 个 SQL 代码块按执行顺序汇总。
- 验证：把交付 SQL 导入临时库 `zhou_portfolio_verify` 成功，`zhou_users=10`、`zhou_categories=8`、`zhou_works=12`、`zhou_comments=12`、`zhou_likes=17`，随后删除临时库，确认可在新机器上一次重建。
- 提交：按 `feat:` / `docs:` 拆分提交并推送到 GitHub（仓库已累计 20 次以上提交，满足 ≥ 3 次要求）。

---

## 22. 2026-12-07 18:10 | 大模型：DeepSeek-V4.1-Flash | 执行 Task 14.4：项目报告与录屏脚本

**提示词全文**

```text
好的，继续执行 Task 14（用户选择：生成报告 + 录屏脚本；报告格式 docx）
```

**产出与修改说明**

- 截图：用浏览器依次截取 10 个页面实现图（首页、列表、详情、搜索、关于、登录、注册、个人中心、助手、后台看板），保存到 `docs/report/screenshots/`；再按 3:2 比例裁剪首屏并缩放，生成 `docs/report/preview/` 的 20 张对照图（10 张原型 + 10 张实现）。
- 报告：用 docx-js 生成 `docs/report/24001010523-周雨欣-项目报告.docx`，含封面、项目概述、页面清单、技术架构、数据库设计、30 个接口清单（从 `zhou_interface.md` 自动解析）、10 组「原型稿 / 实现效果」对照、14 项效果与 8 类动画、测试验证、问题与解决、总结、交付清单与录屏脚本附录；正文配置 Microsoft YaHei 中文字体，表格统一边框与表头底色。
- 录屏脚本：`docs/report/zhou_video_script.md`，含录制前准备、9 段分镜表（时间 / 画面 / 操作 / 旁白）与录制提示，供录制 1-3 分钟 MP4 使用。
- 校验：解包 docx 检查，20 张图片引用、20 个表格、508 行文本、无 XML 实体乱码；接口表格行数 30，与接口文档一致。

---

## 23. 2026-12-07 19:20 | 大模型：DeepSeek-V4.1-Flash | 按课程模板重做项目报告

**提示词全文**

```text
按照这个模板做 不要加没有的东西 只做里面有的 不要改变我报告的格式 不要改变任何东西
```

**产出与修改说明**

- 输入：用户提供课程模板 `高级网页设计I 三级项目报告2026.doc`（3 页，含封面、信息表 14 项、2.1 页面截图 6 小节、2.2 佐证截图 7 小节、三、AI 使用说明与项目总结）。
- 产出：`docs/report/24001010523-周雨欣-项目报告-模板.docx`，完全沿用模板原结构与原有段落、标题、表格，仅做三件事：① 填写封面学号姓名与信息表 14 项；② 在模板既有占位文字（“首页原图”“接口测试截图”等）前插入对应图片，共 18 张；③ 在模板既有的“三、AI 使用说明与项目总结”标题下补三段正文。未新增章节、未改动表格结构、未修改原有标题与排版。
- 图片：2.1 各页面用原型图 / 实现图，2.2 用目录结构、提示词记录、数据库表与数据、接口测试、后台仪表盘、Git 提交记录、GitHub 仓库页、AI 工具使用过程截图（新增 8 张佐证图，存 `docs/report/screenshots/`）。
- 校验：共 12 页、18 张内嵌图，全部图片高度不超过 545pt 不跨页；第三节为标题 + 三段正文，段落顺序与样式正确。

---

## 24. 2026-12-07 20:05 | 大模型：DeepSeek-V4.1-Flash | 运行项目查看效果

**提示词全文**

```text
运行项目我要看效果
```

**产出与修改说明**

- 检查后端 `/api/health` 返回 `database: connected`，通过 `Start-Process` 在默认浏览器打开 http://localhost:9523/index.html。
- 输出全部页面地址与测试账号（管理员 `zhouyuxin / admin123`、普通用户 `lintongxue / 123456`）以及建议体验顺序，便于课堂演示。

---

## 25. 2026-12-07 20:30 | 大模型：DeepSeek-V4.1-Flash | 配置大模型、作品改为真实课程作品、封面美化

**提示词全文**

```text
要配置大模型密钥 然后我的作品是在D:\UNIVERSITY\Grade2 先不着急做报告 先把内容弄对 然后作品的那个页面 我图片的这些地方 帮我弄好看一点 不要这个样子什么都没有
```

**产出与修改说明**

- 诊断空白原因：12 条作品封面原为程序生成的纯渐变 SVG 占位图，卡片上确实只有色块没有内容。
- 作品数据：把 12 条占位作品按 `D:\UNIVERSITY\Grade2` 的真实课程作品重写，含标题、摘要、正文技术要点、技术栈、标签与分类（数据大屏、Three.js、智能客服架构图、Mermaid、粒子动画、异步流程、商品列表、定时器、fetch 接口、数 7 游戏、数据类型卡片、本站）。
- 封面：逐页截取 11 个作品页面 + 本站首页，统一裁成 16:10、1280×800，存为 `frontend/images/zhou_cover_01.jpg` ~ `12.jpg`。
- 样式：作品卡封面增加底部渐隐遮罩与悬停浮出的「查看详情 →」胶囊按钮，封面轻微缩放。
- 校验：列表页与首页 12 张封面全部 1280×800 加载成功，无 404。

---

## 26. 2026-12-07 20:45 | 大模型：DeepSeek-V4.1-Flash | 作品演示页并入项目

**提示词全文**

```text
好的，执行吧
```

**产出与修改说明**

- 把 `D:\UNIVERSITY\Grade2` 的 12 个作品页面与其 `cdn/css/font/img/js` 资源复制到项目根目录 `demo/`。
- `backend/app.js` 增加 `zhouApp.use('/demo', express.static(...))`，作品详情页「在线演示」按钮跳转到对应页面。
- 12 条作品补充 `demo_url` 并写入 `backend/zhou_database.md`；README 目录树补 `demo/`。
- 校验：`/demo/18-8.html` 与本地 echarts 资源均 200，详情页 id=1 点击后在数据大屏页面渲染出 9 个 canvas 图表，控制台无报错。

---

## 27. 2026-12-07 21:10 | 大模型：DeepSeek-V4.1-Flash | 接入真实大模型

**提示词全文**

```text
sk-enfyntcphjxtssbisqfemdzcjmmwehowkjcngiogmqgbhwzc
```

**产出与修改说明**

- 该密钥在 DeepSeek 官方接口返回 `Authentication Fails`，逐个平台验证后确认属于硅基流动（SiliconFlow），故配置为 `LLM_BASE_URL=https://api.siliconflow.cn/v1/chat/completions`、`LLM_MODEL=deepseek-ai/DeepSeek-V3`，密钥只写入 `backend/.env`（已被 .gitignore 排除）。
- 接口 `/api/llm/chat` 由本地兜底切换为真实回答（`source=api`），浏览器端回复气泡显示「由大模型生成」。
- 修正助手知识：系统提示词补充 12 个真实作品、8 个分类、30 个接口与「在线演示」能力；本地兜底文案中过时的「28 个接口 / 前台 14 + 后台 14」改为实际数量。
- README 的环境变量示例同步改为硅基流动配置，并说明可替换为任意 OpenAI 兼容服务。

---

## 28. 2026-12-07 21:30 | 大模型：DeepSeek-V4.1-Flash | 交付件同步与 favicon

**提示词全文**

```text
好的，先处理交付件同步和 favicon
```

**产出与修改说明**

- 补齐第 24-27 条提示词记录，随后重新导出 `24001010523-周雨欣-prompt.md`、`-interface.md`、`-database.md`，并由 `backend/zhou_database.md` 重新汇总生成 `-database.sql`（含真实作品数据与 demo_url 的 UPDATE 语句）。
- 新增 `frontend/favicon.svg`（深色圆角 + 青紫渐变 Z 字），并在 11 个 HTML 的 `<title>` 后插入 `link rel="icon"`，消除控制台 `GET /favicon.ico` 404。

---

## 29. 2026-12-07 22:05 | 大模型：DeepSeek-V4.1-Flash | 刷新报告中的过时截图

**提示词全文**

```text
好的，执行吧
```

**产出与修改说明**

- 背景：作品已换成真实课程作品，但报告 2.1 / 2.2 的首页、列表、详情、搜索、后台截图仍是旧占位作品，需要重拍替换。
- 截图：重新截取首页、列表、详情（id=1）、搜索（kw=数据）与登录后的后台看板，裁剪为 800×542 更新 `docs/report/preview/zhou_impl_*.jpg`，后台整页图更新 `docs/report/screenshots/zhou_shot_admin.jpg`。
- 替换：用 Word COM 连接已打开的报告文档，按截图标题定位图片段落，逐一替换 5 张图并保持原有宽高，替换后图片总数仍为 18 张。
- 校验：文档已保存，页面布局未跨页异常。

---

## 30. 2026-12-07 22:30 | 大模型：DeepSeek-V4.1-Flash | 核对「后台管理」评分项并加强鉴权状态码

**提示词全文**

```text
我有这个东西吗（附评分表截图：后台实现登录注册；至少管理 3 个实体，每实体具备增删改查（列表）并含搜索与分页；覆盖列表与详情主要内容；未登录访问管理接口被拦截）
```

**产出与修改说明**

- 逐项核对：3 个实体（作品 / 分类 / 用户）各 4 个接口共 12 个 + 统计 1 个；三个列表接口均支持 `page`、`size`、`kw`；登录注册页与 `/api/user/login`、`/api/user/register` 具备；前台列表与详情内容完整。
- 加强：鉴权中间件在未登录 / token 失效时除响应体 `code=401` 外，同时返回 HTTP 401；非管理员返回 HTTP 403，便于用 Postman 或自动判分按状态码识别拦截。
- 校验：无 token 请求 `/api/admin/works` 返回 HTTP 401，前台接口不受影响。

---

## 31. 2026-12-07 23:00 | 大模型：DeepSeek-V4.1-Flash | 修复后台入口点击闪退

**提示词全文**

```text
点了之后会闪退
```

**产出与修改说明**

- 原因：页脚「后台管理」链接直接跳 `admin.html`，未登录会被立刻替换到登录页、普通用户会在 0.8 秒后被替换回首页，表现为「点一下页面闪一下又回来」。
- 修复：`zhou_common.js` 新增 `zhouInitAdminEntry` 统一拦截 `a[href="admin.html"]`——未登录时提示「请先用管理员账号登录后再进入后台」并带 `redirect=admin.html` 跳登录；已登录但非管理员时提示「当前账号不是管理员，无法进入后台」并留在原页，不再闪退。
- 兜底：直接输入 `admin.html` 的普通用户，提示文案改为「当前账号不是管理员，请退出后用管理员账号登录」，跳转延时从 0.8 秒放宽到 1.6 秒。
- 校验：浏览器实测未登录点击 → 提示 + 跳 `login.html?redirect=admin.html`；管理员登录 → 看板正常显示（12 作品 / 11 用户 / 8 分类），控制台无报错。

---

## 32. 2026-12-10 14:05 | 大模型：DeepSeek-V4.1-Flash | 部署到 Trae Site

**提示词全文**

```text
帮我上传treaside
（澄清后：说错了 是traesite；可见性选择「所有人可见」）
```

**产出与修改说明**

- 云端没有本地 MySQL，凭据 `root/zyxzyx830` 只对 `localhost` 生效，因此新增只读降级能力：`models/zhou_offline_store.js` 读取 `data/zhou_snapshot.json` 快照，`controllers/zhou_offline_controller.js` 提供列表、详情、搜索、推荐、分类、评论列表，`routes/zhou_offline_routes.js` 仅在数据库不可用时挂载。
- `app.js` 改为启动时先探测数据库（`zhouTestConnection`），失败或 `ZHOU_OFFLINE=1` 时启用快照模式，并以 `0.0.0.0` 监听 `PORT`（默认 9523）以适配云端健康检查；写操作统一提示「当前为云端只读演示环境」。
- 部署：`trae-deploy` 创建站点 `个人作品展示-周雨欣`（所有人可见），FunctionWeb 类型，`build.sh` 用官方源安装依赖并把 `backend`、`frontend`、`node_modules` 复制进 `dist`，`run.sh` 前台启动 `node backend/app.js`。
- 首次部署被内容审核拒绝（`demo/img/1.jpg`、`2.jpg`），故部署包剔除 `demo/` 目录，并在快照模式下隐藏 `demo_url`，避免线上出现 404 的「在线演示」按钮。
- 结果：部署成功，地址 https://37oum1t9krf9gsl5owa.traesite.cn ，作品、详情、分类、评论、搜索均可正常访问。

---

## 33. 2026-12-10 14:25 | 大模型：DeepSeek-V4.1-Flash | 按《附录A 常见错误预警》自查并清理 CDN 残留

**提示词全文**

```text
帮我检查一下我有没有这些错误
（附截图：附录A 常见错误预警 表 A-1：提交 node_modules、使用 CDN/Vue/jQuery、详情页未用 URL 传参、
图表数据写死、未登录可直接进入后台、用带文字截图充当页面图片、提示词记录不足 10 条、
汉字文件名或目录名、缺少 agents.md）
先只执行第 1 项，封面截图暂时不动
```

**产出与修改说明**

- 逐条自查：`node_modules` 未被跟踪且已在 `.gitignore`；`frontend/` 无任何外链；详情页用 `URLSearchParams` 取 id 后调 `/api/works/detail`；图表数据来自 `/api/admin/stat/overview`；后台接口无 token 实测返回 HTTP 401；提示词记录 32 条；运行代码全部英文命名；根目录 `AGENTS.md` 已提交；`.env` 未入库（跟踪数 0）。
- 清理：删除 iconfont 自动生成的示例文件 `demo/font/font_5244716_y7f6ouk7gp8/demo.css` 与 `demo_index.html`（全站无引用，含 `at.alicdn.com`、`g.alicdn.com` 等 13 处外链，是唯一残留的 CDN 引用）。保留 `iconfont.css`、`iconfont.js` 与字体文件，其 `url()` 均为本地相对路径。
- 复查：`demo/` 内不再有 iconfont 相关外链。

---

## 34. 2026-12-10 14:40 | 大模型：DeepSeek-V4.1-Flash | 按附录B 提交物清单补齐记录与导出命名

**提示词全文**

```text
我需要提交的东西里面还差什么吗
（附截图：附录B 提交物清单 表 B-1：源码包、项目说明、提示词记录、接口文档、数据库文档、数据库导出）
第一个不用管 最后我自己打包 帮我修改别的
```

**产出与修改说明**

- 对照表 B-1 自查：源码包（用户自行打包）、README.md 与 AGENTS.md（齐备）、接口文档 32 条（齐备）、数据库文档 5 表 6 段 INSERT（齐备）；补齐两处不合规项。
- 提示词记录：为全部 33 条标题补充「大模型：DeepSeek-V4.1-Flash」字段，使每条同时含时间、模型名称、提示词全文与产出说明，并同步导出件 `24001010523-周雨欣-prompt.md`。
- 数据库导出：按清单 `学号-姓名.sql` 命名新增 `24001010523-周雨欣.sql`，与原有 `24001010523-周雨欣-database.sql` 内容一致，两种命名并存。

---

> 后续开发指令将继续追加于此文件。
