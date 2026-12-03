# 个人作品展示（项目类别：自选）

| 项目信息 | 内容 |
| --- | --- |
| 姓名 | 周雨欣 |
| 学号 | 24001010523 |
| 项目名称 | 个人作品展示 |
| 项目类别 | 自选 |

## 技术栈

- 前端：原生 HTML、CSS、JavaScript（不使用框架，`frontend/`）
- 后端：Node.js + Express，RESTful + MVC，接口统一以 `/api/` 为前缀（`backend/`）
- 数据库：MySQL
- 后端端口：`9523`，同时以 `express.static` 托管 `frontend/` 目录

## 目录结构

```
zhouyuxin1/
├── AGENTS.md                  项目开发规则
├── readme.md                  项目说明
├── zhouyuxin_prompt.md        开发指令记录
├── frontend/                  前端（原生 HTML/CSS/JS）
│   ├── index.html             首页
│   ├── css/                   样式
│   ├── js/                    脚本
│   ├── fonts/                 iconfont 图标文件
│   └── images/                图片资源
└── backend/                   后端（Node.js + Express）
    ├── app.js                 服务入口
    ├── config/                数据库连接配置
    ├── routes/                路由层
    ├── controllers/           控制器层
    ├── models/                数据模型层
    ├── zhou_interface.md      接口记录
    └── zhou_database.md       数据库记录（可据此重建数据库）
```

## 运行方式

1. 在 `backend/` 下安装依赖：

```bash
cnpm i
```

（若失败或超时则使用 `npm i`）

2. 将数据库凭据写入 `backend/.env`（该文件已被 `.gitignore` 排除）：

```
DB_USER=root
DB_PASSWORD=你的密码
DB_HOST=localhost
DB_NAME=zhou_portfolio
DB_PORT=3306
PORT=9523
```

3. 启动服务：

```bash
npm start
```

4. 浏览器访问：<http://localhost:9523>
