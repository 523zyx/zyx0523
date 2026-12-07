# 数据库记录

> 姓名：周雨欣 | 学号：24001010523 | 大模型：DeepSeek-V4.1-Flash
> 记录规则：每次建表、改表或插入数据后，按执行顺序追加对应 SQL（含测试数据 INSERT），禁止覆盖已有内容；仅凭本文件即可在新机器上完整重建数据库。

---

## 2026-12-03 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS zhou_portfolio
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;

USE zhou_portfolio;
```

说明：当前仅完成项目骨架初始化，业务数据表将在对应功能开发时按执行顺序追加到本文件。

---

## 2026-12-07 创建业务数据表与测试数据（4 张表）

### 字段说明

**zhou_users（用户表）**

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INT UNSIGNED AUTO_INCREMENT | 主键 |
| username | VARCHAR(32) UNIQUE | 用户名，唯一 |
| password | VARCHAR(100) | bcrypt 加密后的密码（不可明文） |
| nickname | VARCHAR(32) | 昵称 |
| email | VARCHAR(64) | 邮箱 |
| avatar | VARCHAR(255) | 头像本地路径 |
| role | ENUM('user','admin') | 角色，默认 user |
| status | TINYINT | 1 正常 / 0 禁用 |
| created_at / updated_at | DATETIME | 注册时间 / 更新时间 |

**zhou_categories（作品分类表）**

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INT UNSIGNED AUTO_INCREMENT | 主键 |
| name | VARCHAR(32) UNIQUE | 分类名称 |
| description | VARCHAR(255) | 分类说明 |
| sort_order | INT | 排序，越小越靠前 |
| created_at / updated_at | DATETIME | 时间字段 |

**zhou_works（作品表）**

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INT UNSIGNED AUTO_INCREMENT | 主键 |
| title | VARCHAR(120) | 作品标题 |
| cover | VARCHAR(255) | 封面本地路径 |
| summary | VARCHAR(255) | 列表页摘要 |
| content | TEXT | 详情页完整介绍 |
| category_id | INT UNSIGNED | 外键 → zhou_categories.id |
| tech_stack | VARCHAR(255) | 技术栈，逗号分隔 |
| tags | VARCHAR(255) | 标签，逗号分隔 |
| demo_url / repo_url | VARCHAR(255) | 演示与仓库链接 |
| author_id | INT UNSIGNED | 外键 → zhou_users.id |
| views / likes | INT UNSIGNED | 浏览量 / 收藏数 |
| status | TINYINT | 1 已发布 / 0 下架 |
| created_at / updated_at | DATETIME | 发布时间 / 更新时间 |

**zhou_comments（评论表）**

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INT UNSIGNED AUTO_INCREMENT | 主键 |
| work_id | INT UNSIGNED | 外键 → zhou_works.id（级联删除） |
| user_id | INT UNSIGNED | 外键 → zhou_users.id |
| content | VARCHAR(500) | 评论内容 |
| status | TINYINT | 1 正常 / 0 隐藏 |
| created_at | DATETIME | 评论时间 |

### 执行 SQL（按顺序）

```sql
CREATE DATABASE IF NOT EXISTS zhou_portfolio
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;

USE zhou_portfolio;

DROP TABLE IF EXISTS zhou_comments;
DROP TABLE IF EXISTS zhou_works;
DROP TABLE IF EXISTS zhou_categories;
DROP TABLE IF EXISTS zhou_users;

CREATE TABLE zhou_users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  username VARCHAR(32) NOT NULL COMMENT '用户名，唯一',
  password VARCHAR(100) NOT NULL COMMENT 'bcrypt 加密后的密码',
  nickname VARCHAR(32) NOT NULL COMMENT '昵称',
  email VARCHAR(64) DEFAULT NULL COMMENT '邮箱',
  avatar VARCHAR(255) DEFAULT NULL COMMENT '头像路径（本地相对路径）',
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user' COMMENT '角色：user 普通用户，admin 管理员',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 正常，0 禁用',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_zhou_users_username (username),
  KEY idx_zhou_users_role (role)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '用户表';

CREATE TABLE zhou_categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  name VARCHAR(32) NOT NULL COMMENT '分类名称，唯一',
  description VARCHAR(255) DEFAULT NULL COMMENT '分类说明',
  sort_order INT NOT NULL DEFAULT 0 COMMENT '排序，数值越小越靠前',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_zhou_categories_name (name)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '作品分类表';

CREATE TABLE zhou_works (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  title VARCHAR(120) NOT NULL COMMENT '作品标题',
  cover VARCHAR(255) DEFAULT NULL COMMENT '封面图片（本地相对路径）',
  summary VARCHAR(255) NOT NULL COMMENT '列表页摘要',
  content TEXT COMMENT '详情页完整介绍',
  category_id INT UNSIGNED NOT NULL COMMENT '所属分类',
  tech_stack VARCHAR(255) DEFAULT NULL COMMENT '技术栈，逗号分隔',
  tags VARCHAR(255) DEFAULT NULL COMMENT '标签，逗号分隔',
  demo_url VARCHAR(255) DEFAULT NULL COMMENT '演示链接',
  repo_url VARCHAR(255) DEFAULT NULL COMMENT '源码仓库链接',
  author_id INT UNSIGNED NOT NULL COMMENT '作者（上传用户）',
  views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  likes INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '收藏数',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 已发布，0 下架',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_zhou_works_category (category_id),
  KEY idx_zhou_works_author (author_id),
  KEY idx_zhou_works_created (created_at),
  CONSTRAINT fk_zhou_works_category FOREIGN KEY (category_id) REFERENCES zhou_categories (id),
  CONSTRAINT fk_zhou_works_author FOREIGN KEY (author_id) REFERENCES zhou_users (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '作品表';

CREATE TABLE zhou_comments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  work_id INT UNSIGNED NOT NULL COMMENT '所属作品',
  user_id INT UNSIGNED NOT NULL COMMENT '评论用户',
  content VARCHAR(500) NOT NULL COMMENT '评论内容',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 正常，0 隐藏',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (id),
  KEY idx_zhou_comments_work (work_id),
  KEY idx_zhou_comments_user (user_id),
  CONSTRAINT fk_zhou_comments_work FOREIGN KEY (work_id) REFERENCES zhou_works (id) ON DELETE CASCADE,
  CONSTRAINT fk_zhou_comments_user FOREIGN KEY (user_id) REFERENCES zhou_users (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '作品评论表';

INSERT INTO zhou_users (id, username, password, nickname, email, avatar, role, status, created_at) VALUES
  (1, 'zhouyuxin', '$2b$10$UVVgupzHMmKtvwYOwj5LkOzBj3pItM5xtLXO9xodpmM5JT2sX35Wm', '周雨欣', 'zhouyuxin@example.com', NULL, 'admin', 1, '2026-10-08 09:12:00'),
  (2, 'wanglaoshi', '$2b$10$UVVgupzHMmKtvwYOwj5LkOzBj3pItM5xtLXO9xodpmM5JT2sX35Wm', '王老师', 'wang@example.com', NULL, 'admin', 1, '2026-10-09 10:05:00'),
  (3, 'lintongxue', '$2b$10$VqH03Unu1odLeenuWpVbzOI1pSWSO2SLH8PekjarddDSFLnrPWe5m', '林同学', 'lin@example.com', NULL, 'user', 1, '2026-10-12 14:20:00'),
  (4, 'zhangtongxue', '$2b$10$VqH03Unu1odLeenuWpVbzOI1pSWSO2SLH8PekjarddDSFLnrPWe5m', '张同学', 'zhang@example.com', NULL, 'user', 1, '2026-10-15 16:40:00'),
  (5, 'litongxue', '$2b$10$VqH03Unu1odLeenuWpVbzOI1pSWSO2SLH8PekjarddDSFLnrPWe5m', '李同学', 'li@example.com', NULL, 'user', 1, '2026-10-20 11:08:00'),
  (6, 'zhaotongxue', '$2b$10$VqH03Unu1odLeenuWpVbzOI1pSWSO2SLH8PekjarddDSFLnrPWe5m', '赵同学', 'zhao@example.com', NULL, 'user', 1, '2026-10-24 19:32:00'),
  (7, 'chentongxue', '$2b$10$VqH03Unu1odLeenuWpVbzOI1pSWSO2SLH8PekjarddDSFLnrPWe5m', '陈同学', 'chen@example.com', NULL, 'user', 1, '2026-11-02 08:55:00'),
  (8, 'liutongxue', '$2b$10$VqH03Unu1odLeenuWpVbzOI1pSWSO2SLH8PekjarddDSFLnrPWe5m', '刘同学', 'liu@example.com', NULL, 'user', 1, '2026-11-09 15:26:00'),
  (9, 'suntongxue', '$2b$10$VqH03Unu1odLeenuWpVbzOI1pSWSO2SLH8PekjarddDSFLnrPWe5m', '孙同学', 'sun@example.com', NULL, 'user', 1, '2026-11-16 13:47:00'),
  (10, 'zhoutongxue', '$2b$10$VqH03Unu1odLeenuWpVbzOI1pSWSO2SLH8PekjarddDSFLnrPWe5m', '周同学', 'zhou2@example.com', NULL, 'user', 1, '2026-11-30 20:18:00');

INSERT INTO zhou_categories (id, name, description, sort_order, created_at) VALUES
  (1, '前端页面', '使用原生 HTML/CSS 完成的响应式页面', 1, '2026-10-08 09:20:00'),
  (2, '课程项目', '课程作业中完成的完整项目', 2, '2026-10-08 09:21:00'),
  (3, 'UI 设计', '页面视觉稿与组件规范', 3, '2026-10-08 09:22:00'),
  (4, '工具作品', '提升开发与运维效率的小工具', 4, '2026-10-08 09:23:00'),
  (5, '练习组件', '轮播、选项卡等交互组件练习', 5, '2026-10-08 09:24:00'),
  (6, 'Canvas 动画', 'Canvas 与 CSS 动画实验', 6, '2026-10-08 09:25:00'),
  (7, '数据可视化', 'ECharts 图表与数据看板', 7, '2026-10-08 09:26:00'),
  (8, '全栈联调', '前后端接口联调与数据库协作', 8, '2026-10-08 09:27:00');

INSERT INTO zhou_works (id, title, cover, summary, content, category_id, tech_stack, tags, demo_url, repo_url, author_id, views, likes, status, created_at) VALUES
  (1, '响应式个人博客首页', 'images/zhou_work_1.svg', '深色玻璃拟态风格的个人博客首页，含 Canvas 粒子背景与滚动监听。', '使用原生 HTML5 与 CSS3 完成页面结构，采用 Flex 与 Grid 混合布局，配合 CSS 变量统一配色。首页包含个人信息区、推荐轮播、最新文章列表与页脚，并用原生 JavaScript 实现了 Canvas 粒子背景、导航吸顶与滚动进度条。整站无任何框架与 CDN 依赖。', 1, 'HTML,CSS,JavaScript', '首页,玻璃拟态,Canvas', NULL, NULL, 1, 286, 23, 1, '2026-11-18 10:12:00'),
  (2, '作品展示站前后端联调', 'images/zhou_work_2.svg', 'Express + MySQL 提供列表、详情、搜索接口，前端原生渲染。', '以个人作品展示为主题完成的前后端分离练习。后端使用 Express 分层（routes/controllers/models），提供作品列表、详情、搜索、分类等接口，统一返回 code/msg/data；数据库使用 MySQL，作品与分类通过外键关联。前端通过 fetch 调用接口渲染卡片列表，详情页使用 URLSearchParams 解析 id 后请求详情接口。', 8, 'Express,MySQL,JavaScript', '前后端分离,接口,MySQL', NULL, NULL, 1, 194, 31, 1, '2026-11-26 15:30:00'),
  (3, '后台管理界面视觉稿', 'images/zhou_work_3.svg', '左侧导航 + 数据看板的后台视觉规范，统一圆角与阴影。', '整理后台管理系统的视觉规范：左侧 232px 固定导航、右侧内容区、顶部操作栏；卡片统一 16px 圆角与低饱和渐变描边；表格行高 44px，操作按钮使用文字链样式。同时输出仪表盘的 KPI 卡片、柱状图与折线图排布方案，作为后台页面实现的依据。', 3, 'UI,设计规范', '后台,视觉稿,规范', NULL, NULL, 1, 118, 14, 1, '2026-12-01 09:40:00'),
  (4, '原生轮播图组件', 'images/zhou_work_4.svg', '自动播放 + 指示点 + 左右箭头，纯原生 JavaScript 实现。', '不依赖任何轮播库，用原生 JavaScript 实现轮播：setInterval 自动播放、鼠标移入暂停、指示点与左右箭头切换、无缝衔接逻辑；切换使用 CSS transform 与 0.5s 缓动过渡。组件封装为 IIFE，暴露 init 方法，便于在其他页面复用。', 5, 'JavaScript,CSS', '轮播,组件,定时器', NULL, NULL, 1, 152, 19, 1, '2026-10-29 14:05:00'),
  (5, '数据库连接自检页', 'images/zhou_work_5.svg', '输入账号密码测试 MySQL 连通性，成功与失败均有提示。', '页面提供用户名与密码输入框，提交后由后端使用 mysql2 以传入凭据尝试连接数据库，返回服务器版本、主机、数据库名等信息；错误按类型映射为中文提示（密码错误、服务未启动、库不存在、超时）。该页面用于部署前自检数据库配置是否正确。', 4, 'Node.js,MySQL', '数据库,自检,运维', NULL, NULL, 1, 96, 8, 1, '2026-12-02 11:15:00'),
  (6, '学生信息管理表格', 'images/zhou_work_6.svg', '表格渲染、关键词过滤、分页与表单校验的课程练习。', '课程练习项目：使用数组模拟数据源，实现表格渲染、按姓名与学号关键词过滤、前端分页、新增与编辑表单的正则校验。重点练习事件委托、数组方法（filter/map/sort）与 DOM 更新，页面样式与主站保持一致。', 2, 'JavaScript,HTML,CSS', '表格,分页,表单校验', NULL, NULL, 1, 203, 17, 1, '2026-10-16 16:20:00'),
  (7, 'Canvas 粒子背景实验', 'images/zhou_work_7.svg', '粒子网络背景，鼠标移动产生连线，支持高分屏适配。', '基于 Canvas 2D 实现的粒子网络背景：粒子随机分布并缓慢移动，距离小于阈值的粒子之间绘制半透明连线，鼠标靠近时连线加强。使用 requestAnimationFrame 驱动动画，按 devicePixelRatio 适配高分屏，并在 prefers-reduced-motion 下自动降级为静态背景。', 6, 'Canvas,JavaScript', 'Canvas,动画,粒子', NULL, NULL, 1, 168, 21, 1, '2026-11-06 20:02:00'),
  (8, '选项卡与滚动监听练习', 'images/zhou_work_8.svg', '分类选项卡切换与页面滚动监听结合的交互练习。', '实现分类选项卡与滚动监听两个常见交互：选项卡支持点击切换与内容淡入；滚动监听用于导航吸顶、当前区块高亮与回到顶部按钮的显示隐藏。练习重点是滚动事件的节流处理与状态同步。', 5, 'JavaScript,CSS', '选项卡,滚动监听,节流', NULL, NULL, 2, 141, 11, 1, '2026-11-12 10:48:00'),
  (9, '登录注册表单校验', 'images/zhou_work_9.svg', '用户名、密码、邮箱正则校验与重复提交拦截。', '登录与注册表单的校验实践：用户名 4–16 位字母数字下划线、密码至少 6 位且包含字母与数字、邮箱格式校验；输入失焦即时校验，提交前统一校验并阻止重复提交。表单错误信息使用行内提示，样式与主站表单统一。', 2, 'JavaScript,Express', '表单校验,正则,登录', NULL, NULL, 2, 122, 9, 1, '2026-11-30 17:26:00'),
  (10, 'ECharts 作品数据看板', 'images/zhou_work_10.svg', '分类作品数量柱状图与近 7 天新增折线图。', '使用本地 ECharts 文件绘制两个图表：各分类作品数量柱状图与近 7 天新增作品折线图。数据通过 /api/admin/stat/overview 接口获取，前端不做任何硬编码；图表配色与主站一致，坐标轴与图例文字清晰可读。', 7, 'ECharts,JavaScript', '图表,仪表盘,统计', NULL, NULL, 1, 97, 12, 1, '2026-12-04 15:12:00'),
  (11, '搜索页交互原型', 'images/zhou_work_11.svg', '关键词搜索、搜索历史与无结果空状态的交互原型。', '搜索页原型：顶部大搜索框、热门关键词、结果统计、结果列表与分页；输入时即时过滤本地数据，回车调用搜索接口；搜索历史保存在 localStorage，最多保留 8 条；无结果时展示空状态插画与建议关键词。', 1, 'HTML,CSS,JavaScript', '搜索,原型,空状态', NULL, NULL, 2, 78, 6, 1, '2026-12-05 10:30:00'),
  (12, '个人简历静态页', 'images/zhou_work_12.svg', '个人信息、技能与经历的单页简历，打印友好。', '单页静态简历：左侧个人信息与联系方式，右侧经历时间线与技能熟练度条；全部使用 Flex/Grid 布局，并提供打印样式（@media print）使导出 PDF 时排版不塌陷。', 1, 'HTML,CSS', '简历,静态页,打印样式', NULL, NULL, 1, 88, 7, 1, '2026-10-08 10:00:00');

INSERT INTO zhou_comments (id, work_id, user_id, content, status, created_at) VALUES
  (1, 1, 3, '详情页的 URL 传参写得很清楚，学到了。', 1, '2026-11-20 09:12:00'),
  (2, 1, 4, '配色很统一，玻璃拟态看起来很舒服。', 1, '2026-11-21 10:35:00'),
  (3, 2, 2, '接口响应格式统一，建议补充异常分支的提示。', 1, '2026-11-27 11:05:00'),
  (4, 2, 5, '前后端联调的部分很实用，想了解分页 SQL 的写法。', 1, '2026-11-28 14:22:00'),
  (5, 2, 6, '详情页和列表页的数据结构差异解释得很明白。', 1, '2026-11-29 09:48:00'),
  (6, 3, 3, '圆角与阴影规范整理得很好，可以直接复用。', 1, '2026-12-01 15:30:00'),
  (7, 3, 7, '左侧导航的层级很清楚，看板区块划分合理。', 1, '2026-12-02 09:16:00'),
  (8, 4, 4, '指示点的呼吸动画很自然，不会分散注意力。', 1, '2026-10-30 16:40:00'),
  (9, 4, 8, '键盘左右键切换能加上就更好了。', 1, '2026-10-31 20:12:00'),
  (10, 5, 5, '连接失败时的提示很明确，排查数据库问题很方便。', 1, '2026-12-02 13:05:00'),
  (11, 5, 9, '自检页放在后台入口会更合适，避免前台暴露。', 1, '2026-12-03 10:28:00'),
  (12, 1, 10, '首页的粒子背景很有设计感，想知道 DPR 是怎么处理的。', 1, '2026-12-06 21:06:00');
```

### 执行结果

| 表 | 记录数 |
| --- | --- |
| zhou_users | 10（含 2 个 admin） |
| zhou_categories | 8 |
| zhou_works | 12 |
| zhou_comments | 12 |

测试账号：管理员 `zhouyuxin` / `admin123`、`wanglaoshi` / `admin123`；普通用户 `lintongxue` 等 / `123456`（数据库中均为 bcrypt 密文）。

说明：作品封面 `frontend/images/zhou_work_1.svg` ~ `zhou_work_12.svg` 为本地原创渐变占位图，后续可替换为实际截图。

---

## 2026-12-07 新增收藏关系表 zhou_likes（收藏功能）

### 字段说明

**zhou_likes（作品收藏表）**

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INT UNSIGNED AUTO_INCREMENT | 主键 |
| work_id | INT UNSIGNED | 外键 → zhou_works.id（级联删除） |
| user_id | INT UNSIGNED | 外键 → zhou_users.id |
| created_at | DATETIME | 收藏时间 |

说明：作品收藏需要记录“谁收藏了哪件作品”，否则无法实现收藏/取消收藏切换与个人中心“我的收藏”，因此新增该关系表；`(work_id, user_id)` 建唯一索引防止重复收藏，`zhou_works.likes` 字段与该表的记录数保持同步（测试数据中 likes 为历史累计值，实际增删按表内记录加减）。

### 执行 SQL（按顺序）

```sql
USE zhou_portfolio;

CREATE TABLE zhou_likes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  work_id INT UNSIGNED NOT NULL COMMENT '收藏的作品',
  user_id INT UNSIGNED NOT NULL COMMENT '收藏用户',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_zhou_likes_work_user (work_id, user_id),
  KEY idx_zhou_likes_user (user_id),
  CONSTRAINT fk_zhou_likes_work FOREIGN KEY (work_id) REFERENCES zhou_works (id) ON DELETE CASCADE,
  CONSTRAINT fk_zhou_likes_user FOREIGN KEY (user_id) REFERENCES zhou_users (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '作品收藏表';

INSERT INTO zhou_likes (id, work_id, user_id, created_at) VALUES
  (1, 1, 3, '2026-11-20 09:30:00'),
  (2, 1, 4, '2026-11-21 10:40:00'),
  (3, 2, 3, '2026-11-27 11:20:00'),
  (4, 2, 5, '2026-11-28 14:35:00'),
  (5, 2, 6, '2026-11-29 09:55:00'),
  (6, 3, 7, '2026-12-02 09:25:00'),
  (7, 4, 4, '2026-10-30 16:50:00'),
  (8, 5, 5, '2026-12-02 13:15:00'),
  (9, 5, 9, '2026-12-03 10:35:00'),
  (10, 6, 3, '2026-12-01 10:05:00'),
  (11, 7, 8, '2026-11-22 15:12:00'),
  (12, 8, 10, '2026-11-27 19:40:00');
```

### 执行结果

| 表 | 记录数 |
| --- | --- |
| zhou_likes | 12 |

---

## 2026-12-07 补充演示账号收藏数据

说明：个人中心“我的收藏”需要演示数据，为两个测试账号（`zhouyuxin` id=1、`lintongxue` id=2）补充收藏记录，并同步增加对应作品的收藏数。

```sql
INSERT INTO zhou_likes (work_id, user_id) VALUES
  (1, 1),
  (2, 1),
  (5, 1),
  (3, 2),
  (7, 2);

UPDATE zhou_works SET likes = likes + 1 WHERE id IN (1, 2, 3, 5, 7);
```

### 执行结果

| 表 | 记录数 |
| --- | --- |
| zhou_likes | 17 |

---

## 作品数据改为真实课程作品（2026-12-07）

> 说明：把 12 条占位作品替换为第二学期课程真实作品（数据大屏、Three.js、架构图、Mermaid、粒子动画、异步流程、商品列表、定时器、接口请求、数 7 游戏、数据类型卡片、本站），封面改为对应页面截图 `local images/zhou_cover_*.jpg`，作品 id 保持不变以维持评论与收藏关联。

```sql
UPDATE zhou_works SET title = '数据大屏 · 地理飞线圈', summary = '三列布局的运营大屏，中间经纬网格圆盘配城市散点与飞线流光，四周搭配柱状、环形、雷达与仪表盘。', content = '用 ECharts 完成三列大屏布局：中间上部是经纬网格圆盘，城市散点随飞线流光跳动；左右两列放柱状图、环形图、雷达图与仪表盘，整体深色主题，数据定时刷新。\n\n技术要点：\n1. 三列 flex 布局 + 等比缩放适配 16:9 屏幕；\n2. 使用 geo 坐标系绘制城市散点与飞线；\n3. 数字滚动动画与图表联动。', category_id = 7, tech_stack = 'ECharts,Canvas,三列布局', tags = '数据大屏,飞线,可视化', cover = 'images/zhou_cover_01.jpg', updated_at = NOW() WHERE id = 1;
UPDATE zhou_works SET title = 'Three.js 三维场景', summary = '环面结星系与知识网络两张三维图，支持拖拽旋转、滚轮缩放，节点带呼吸光晕，标签跟随节点。', content = '用 Three.js 搭建两个三维场景：环面结星系与知识网络。支持拖拽旋转与滚轮缩放，节点使用精灵与光晕材质做呼吸效果，标签通过 canvas 贴图生成并跟随节点移动。\n\n技术要点：\n1. OrbitControls 控制相机；\n2. 环面结几何体 + 粒子材质；\n3. canvas 文字贴图作为 Sprite 标签。', category_id = 6, tech_stack = 'Three.js,WebGL,三维交互', tags = '3D,粒子,交互', cover = 'images/zhou_cover_02.jpg', updated_at = NOW() WHERE id = 2;
UPDATE zhou_works SET title = '智能客服架构图', summary = '用纯 SVG 画出 RAG 检索增强全链路：知识治理、混合召回、重排、生成与评测反馈闭环。', content = '纯 SVG 手绘 RAG 架构图，分为知识治理、混合召回、重排、生成与评测反馈五个层次，用不同颜色区分数据流与控制流，图形为矢量绘制，任意缩放不失真。\n\n技术要点：\n1. SVG 分组与路径绘制；\n2. 箭头 marker 与虚线区分流向；\n3. 响应式 viewBox 适配。', category_id = 3, tech_stack = 'SVG,RAG,架构设计', tags = '架构图,知识库,流程图', cover = 'images/zhou_cover_03.jpg', updated_at = NOW() WHERE id = 3;
UPDATE zhou_works SET title = 'Mermaid 三类图表', summary = '一套业务数据画出流程图、ER 图与时序图，标签页切换懒渲染，图表文本可直接复用。', content = '用 Mermaid 把同一套客服业务数据画成流程图、ER 图与时序图，切换标签页时才渲染对应图表；图表以文本代码形式保存，方便复制到课程文档中复用。\n\n技术要点：\n1. Mermaid 语法（flowchart / erDiagram / sequenceDiagram）；\n2. 标签页懒渲染；\n3. 复制代码按钮。', category_id = 4, tech_stack = 'Mermaid,流程图,ER 图', tags = '图表,时序图,文档', cover = 'images/zhou_cover_04.jpg', updated_at = NOW() WHERE id = 4;
UPDATE zhou_works SET title = '粒子文字动画', summary = '离屏 canvas 采样文字生成上千粒子，从两侧飞入拼字，鼠标划过会被推开再自动聚合。', content = '离屏 canvas 逐像素采样文字轮廓生成上千粒子，入场时粒子从两侧飞入拼出文字；鼠标移动到一定范围内会把粒子推开，离开后自动回弹聚合，整体由 requestAnimationFrame 驱动。\n\n技术要点：\n1. 离屏 canvas getImageData 采样；\n2. 粒子数据结构与缓动；\n3. 鼠标斥力与回弹。', category_id = 6, tech_stack = 'Canvas,粒子系统,requestAnimationFrame', tags = '动画,文字,交互', cover = 'images/zhou_cover_05.jpg', updated_at = NOW() WHERE id = 5;
UPDATE zhou_works SET title = '异步流程 · 包饺子', summary = '用 Promise 与 async/await 编排买原料到包饺子的流程，每个节点有状态变化与耗时统计。', content = '把包饺子拆成买原料、和面、和馅、擀皮、包馅五个异步节点，用 Promise 与 async/await 串行编排；节点执行时切换状态样式并累计耗时，直观展示异步流程的执行顺序。\n\n技术要点：\n1. Promise 封装延时任务；\n2. async/await 串行执行；\n3. 状态样式切换与计时。', category_id = 2, tech_stack = 'Promise,async/await,流程状态', tags = '异步,流程,动画', cover = 'images/zhou_cover_06.jpg', updated_at = NOW() WHERE id = 6;
UPDATE zhou_works SET title = '商品列表 · dummyjson', summary = '用 fetch 拉取远程商品数据，渲染成带缩略图、价格与评分的卡片，可跳转详情页。', content = '调用 dummyjson 商品接口，用 fetch 拉取数据后渲染成响应式卡片网格，每张卡展示缩略图、标题、价格与评分，点击进入详情页，同时处理加载中与失败状态。\n\n技术要点：\n1. fetch 获取远程数据；\n2. 模板字符串批量渲染；\n3. 响应式网格与详情页传参。', category_id = 2, tech_stack = 'fetch,列表渲染,响应式网格', tags = '接口,商品,列表', cover = 'images/zhou_cover_07.jpg', updated_at = NOW() WHERE id = 7;
UPDATE zhou_works SET title = '两种定时器', summary = 'setTimeout 负责单次延迟，setInterval 负责循环执行，页面可启动、暂停与重置倒计时。', content = '对比 setTimeout 与 setInterval 的差异：前者用于单次延迟提示，后者用于循环倒计时；页面提供启动、暂停与重置按钮，及时 clearTimeout / clearInterval 避免重复计时。\n\n技术要点：\n1. 两种定时器的使用场景；\n2. 计时器句柄管理与清除；\n3. 倒计时状态维护。', category_id = 5, tech_stack = 'setTimeout,setInterval,清除定时器', tags = '定时器,倒计时,基础', cover = 'images/zhou_cover_08.jpg', updated_at = NOW() WHERE id = 8;
UPDATE zhou_works SET title = 'fetch 请求接口', summary = '调用 dog.ceo 随机图片接口，处理加载中、成功与失败三种状态，点一下换一张。', content = '调用 dog.ceo 随机狗狗图片接口，点击按钮后进入加载状态，成功后替换图片，失败时显示错误提示，练习 fetch 的 then/catch 写法与响应状态判断。\n\n技术要点：\n1. fetch 请求与 JSON 解析；\n2. 三种 UI 状态切换；\n3. 错误兜底提示。', category_id = 5, tech_stack = 'fetch,异步请求,错误处理', tags = '接口,图片,状态', cover = 'images/zhou_cover_09.jpg', updated_at = NOW() WHERE id = 9;
UPDATE zhou_works SET title = '数 7 游戏', summary = '用循环生成 100 个盒子，按 7 的倍数、个位是 7、十位是 7 的规则判断哪些位置留空。', content = '循环生成 1 到 100 的盒子，按「7 的倍数、个位是 7、十位是 7」三种规则判断需要留空的位置，练习 for 循环、取余运算与字符串方法。\n\n技术要点：\n1. for 循环批量生成 DOM；\n2. 取余与字符串判断；\n3. CSS Grid 排版。', category_id = 1, tech_stack = '循环,条件判断,DOM 生成', tags = '练习,逻辑,网格', cover = 'images/zhou_cover_10.jpg', updated_at = NOW() WHERE id = 10;
UPDATE zhou_works SET title = '数据类型卡片', summary = '把六种数据类型做成卡片网格，每张卡片标出对应的 typeof 返回值。', content = '把字符串、数字、布尔、数组、对象、函数六种数据类型做成卡片，每张卡片给出示例值与 typeof 结果，配合 CSS Grid 排版，作为基础语法速查页。\n\n技术要点：\n1. typeof 运算符；\n2. CSS Grid 卡片布局；\n3. 代码高亮样式。', category_id = 1, tech_stack = 'typeof,基础语法,Grid', tags = '基础,类型,卡片', cover = 'images/zhou_cover_11.jpg', updated_at = NOW() WHERE id = 11;
UPDATE zhou_works SET title = '个人作品展示网站（本站）', summary = '原生 HTML/CSS/JS + Node.js + Express + MySQL 的全栈作品集，含后台管理与 AI 助手。', content = '本站为《高级网页设计 I》三级项目：前台包含首页、作品列表、详情、搜索、关于我、登录注册、个人中心与 AI 站内助手；后台包含数据看板与作品、分类、用户三套增删改查。\n\n技术要点：\n1. 原生前端 + 统一请求封装与 JWT 鉴权；\n2. Express 分层（routes / controllers / models）；\n3. ECharts 看板、SVG 图形验证码与大模型代理接口。', category_id = 8, tech_stack = 'HTML,CSS,JavaScript,Node.js,Express,MySQL', tags = '全栈,作品集,后台管理', cover = 'images/zhou_cover_12.jpg', updated_at = NOW() WHERE id = 12;
```

---

## 作品补充演示地址（2026-12-07）

> 说明：把课程作品页面复制到项目 `demo/` 目录，由 Express 以 `/demo` 静态托管，作品详情页的「在线演示」按钮跳转到对应页面。

```sql
UPDATE zhou_works SET demo_url = '/demo/18-8.html' WHERE id = 1;
UPDATE zhou_works SET demo_url = '/demo/18-7.html' WHERE id = 2;
UPDATE zhou_works SET demo_url = '/demo/18-3.html' WHERE id = 3;
UPDATE zhou_works SET demo_url = '/demo/18-6.html' WHERE id = 4;
UPDATE zhou_works SET demo_url = '/demo/18-1.html' WHERE id = 5;
UPDATE zhou_works SET demo_url = '/demo/17-6.html' WHERE id = 6;
UPDATE zhou_works SET demo_url = '/demo/17-3.html' WHERE id = 7;
UPDATE zhou_works SET demo_url = '/demo/17-5.html' WHERE id = 8;
UPDATE zhou_works SET demo_url = '/demo/17-2.html' WHERE id = 9;
UPDATE zhou_works SET demo_url = '/demo/15-1.html' WHERE id = 10;
UPDATE zhou_works SET demo_url = '/demo/14-1.html' WHERE id = 11;
UPDATE zhou_works SET demo_url = '/index.html' WHERE id = 12;
```
