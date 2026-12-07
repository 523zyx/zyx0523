# 接口记录

> 姓名：周雨欣 | 学号：24001010523 | 大模型：DeepSeek-V4.1-Flash
> 记录规则：每次创建或修改接口后，按 `接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间` 追加记录，禁止覆盖已有内容。

---

## 1. 系统状态检测

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无

请求示例：

```
GET http://localhost:9523/api/health
```

- 响应格式：`{ "code": 0, "msg": "提示信息", "data": { ... } }`

响应示例：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "service": "zhou-portfolio-backend",
    "port": 9523,
    "database": "connected",
    "time": "2026/12/3 14:10:00"
  }
}
```

- 修改时间：2026-12-03

---

## 2. 数据库连接测试

- 接口路径：`/api/database/connect`
- HTTP 方法：`POST`
- 请求参数（`Content-Type: application/json`）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `username` | string | 是 | 数据库用户名 |
| `password` | string | 是 | 数据库密码 |

请求示例：

```json
{
  "username": "root",
  "password": "你的数据库密码"
}
```

连接的主机、端口与数据库名取自 `backend/.env`（`DB_HOST`、`DB_PORT`、`DB_NAME`）。

- 响应格式：`{ "code": 0, "msg": "提示信息", "data": { ... } }`

成功示例：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "user": "root",
    "host": "localhost",
    "port": 3306,
    "database": "zhou_portfolio",
    "version": "8.0.36",
    "time": "2026/12/3 14:30:00"
  }
}
```

失败示例（用户名或密码错误）：

```json
{
  "code": 500,
  "msg": "连接失败：用户名或密码错误，请重新输入",
  "data": { "code": "ER_ACCESS_DENIED_ERROR" }
}
```

失败示例（参数为空）：

```json
{
  "code": 400,
  "msg": "用户名和密码不能为空",
  "data": null
}
```

- 修改时间：2026-12-03

---

## 3. 作品列表

- 接口路径：`/api/works/list`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `page` | number | 否 | 页码，默认 1 |
| `size` | number | 否 | 每页条数，默认 9，最大 100 |
| `category` | number | 否 | 分类 id，默认 0 表示全部分类 |

请求示例：

```
GET http://localhost:9523/api/works/list?page=1&size=3&category=0
```

- 响应格式：`{ "code": 0, "msg": "提示信息", "data": { "list": [], "total": 0, "page": 1, "size": 9 } }`

响应示例：

```json
{
  "code": 0,
  "msg": "获取作品列表成功",
  "data": {
    "list": [
      {
        "id": 11,
        "title": "搜索页交互原型",
        "cover": "images/zhou_work_11.svg",
        "summary": "关键词搜索、搜索历史与无结果空状态的交互原型。",
        "category_id": 1,
        "tech_stack": "HTML,CSS,JavaScript",
        "tags": "搜索,原型,空状态",
        "demo_url": null,
        "repo_url": null,
        "author_id": 2,
        "views": 78,
        "likes": 6,
        "status": 1,
        "created_at": "2026-12-05T02:30:00.000Z",
        "category_name": "前端页面",
        "author_nickname": "王老师"
      }
    ],
    "total": 12,
    "page": 1,
    "size": 3
  }
}
```

说明：只返回 `status = 1`（已发布）的作品，按发布时间倒序；列表不返回详情正文 `content`。

- 修改时间：2026-12-07

---

## 4. 作品详情

- 接口路径：`/api/works/detail`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | number | 是 | 作品 id |
| `Authorization` | header | 否 | 携带 token 时多返回 `liked`（当前用户是否已收藏） |

请求示例：

```
GET http://localhost:9523/api/works/detail?id=3
```

- 响应格式：`{ "code": 0, "msg": "获取作品详情成功", "data": { ...作品全部字段 } }`

响应示例：

```json
{
  "code": 0,
  "msg": "获取作品详情成功",
  "data": {
    "id": 3,
    "title": "后台管理界面视觉稿",
    "cover": "images/zhou_work_3.svg",
    "summary": "左侧导航 + 数据看板的后台视觉规范，统一圆角与阴影。",
    "content": "整理后台管理系统的视觉规范：左侧 232px 固定导航、右侧内容区、顶部操作栏……",
    "category_id": 3,
    "tech_stack": "UI,设计规范",
    "tags": "后台,视觉稿,规范",
    "demo_url": null,
    "repo_url": null,
    "author_id": 1,
    "views": 120,
    "likes": 14,
    "status": 1,
    "created_at": "2026-12-01T01:40:00.000Z",
    "updated_at": "2026-12-01T01:40:00.000Z",
    "category_name": "UI 设计",
    "author_nickname": "周雨欣",
    "liked": false
  }
}
```

失败示例（缺少 id）：

```json
{ "code": 400, "msg": "作品 id 不合法", "data": null }
```

失败示例（作品不存在或已下架）：

```json
{ "code": 404, "msg": "作品不存在或已下架", "data": null }
```

说明：每次成功访问会把 `views` 加 1，返回值中的 `views` 为加 1 后的最新值。

- 修改时间：2026-12-07

---

## 5. 作品搜索

- 接口路径：`/api/works/search`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `kw` | string | 是 | 关键词，匹配标题、摘要、技术栈、标签 |
| `page` | number | 否 | 页码，默认 1 |
| `size` | number | 否 | 每页条数，默认 9 |

请求示例：

```
GET http://localhost:9523/api/works/search?kw=接口&page=1&size=5
```

- 响应格式：`{ "code": 0, "msg": "搜索成功", "data": { "keyword": "", "list": [], "total": 0, "page": 1, "size": 5 } }`

响应示例：

```json
{
  "code": 0,
  "msg": "搜索成功",
  "data": {
    "keyword": "接口",
    "list": [
      { "id": 2, "title": "作品展示站前后端联调", "summary": "Express + MySQL 提供列表、详情、搜索接口，前端原生渲染。", "category_name": "全栈联调", "views": 194, "likes": 31 }
    ],
    "total": 1,
    "page": 1,
    "size": 5
  }
}
```

失败示例（关键词为空）：

```json
{ "code": 400, "msg": "搜索关键词不能为空", "data": null }
```

- 修改时间：2026-12-07

---

## 6. 相关推荐

- 接口路径：`/api/works/recommend`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | number | 是 | 当前作品 id |

请求示例：

```
GET http://localhost:9523/api/works/recommend?id=3
```

- 响应格式：`{ "code": 0, "msg": "获取相关推荐成功", "data": { "list": [] } }`

响应示例：

```json
{
  "code": 0,
  "msg": "获取相关推荐成功",
  "data": {
    "list": [
      { "id": 7, "title": "作品卡片悬浮动效练习", "category_id": 5, "category_name": "练习组件", "views": 133, "likes": 16 }
    ]
  }
}
```

失败示例：

```json
{ "code": 404, "msg": "作品不存在", "data": null }
```

说明：优先取同分类 4 条，不足 4 条时用其他热门作品（按浏览量倒序）补齐。

- 修改时间：2026-12-07

---

## 7. 收藏 / 取消收藏

- 接口路径：`/api/works/like`
- HTTP 方法：`POST`
- 请求参数（需登录，请求头 `Authorization: Bearer <token>`）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `work_id` | number | 是 | 作品 id |

请求示例：

```
POST http://localhost:9523/api/works/like
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{ "work_id": 6 }
```

- 响应格式：`{ "code": 0, "msg": "收藏成功 / 已取消收藏", "data": { "liked": true, "likes": 18 } }`

响应示例（收藏）：

```json
{ "code": 0, "msg": "收藏成功", "data": { "liked": true, "likes": 18 } }
```

响应示例（取消收藏）：

```json
{ "code": 0, "msg": "已取消收藏", "data": { "liked": false, "likes": 17 } }
```

失败示例（未登录）：

```json
{ "code": 401, "msg": "未登录，请先登录", "data": null }
```

失败示例（作品不存在）：

```json
{ "code": 404, "msg": "作品不存在或已下架", "data": null }
```

说明：收藏记录写入 `zhou_likes`，`(work_id, user_id)` 唯一，切换时同步增减 `zhou_works.likes`。

- 修改时间：2026-12-07

---

## 8. 分类列表

- 接口路径：`/api/categories/list`
- HTTP 方法：`GET`
- 请求参数：无

请求示例：

```
GET http://localhost:9523/api/categories/list
```

- 响应格式：`{ "code": 0, "msg": "获取分类列表成功", "data": { "list": [], "total": 8 } }`

响应示例：

```json
{
  "code": 0,
  "msg": "获取分类列表成功",
  "data": {
    "list": [
      { "id": 1, "name": "前端页面", "description": "使用原生 HTML/CSS 完成的响应式页面", "sort_order": 1, "work_count": 3 }
    ],
    "total": 8
  }
}
```

说明：`work_count` 为该分类下已发布作品数，列表按 `sort_order` 升序。

- 修改时间：2026-12-07

---

## 9. 评论列表

- 接口路径：`/api/comments/list`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `work_id` | number | 是 | 作品 id |
| `page` | number | 否 | 页码，默认 1 |
| `size` | number | 否 | 每页条数，默认 10 |

请求示例：

```
GET http://localhost:9523/api/comments/list?work_id=1&page=1&size=10
```

- 响应格式：`{ "code": 0, "msg": "获取评论列表成功", "data": { "list": [], "total": 3, "page": 1, "size": 10 } }`

响应示例：

```json
{
  "code": 0,
  "msg": "获取评论列表成功",
  "data": {
    "list": [
      {
        "id": 12,
        "work_id": 1,
        "user_id": 10,
        "content": "首页的粒子背景很有设计感，想知道 DPR 是怎么处理的。",
        "created_at": "2026-12-06T13:06:00.000Z",
        "nickname": "周同学",
        "avatar": null
      }
    ],
    "total": 3,
    "page": 1,
    "size": 10
  }
}
```

失败示例：

```json
{ "code": 400, "msg": "作品 id 不合法", "data": null }
```

- 修改时间：2026-12-07

---

## 10. 发表评论

- 接口路径：`/api/comments/add`
- HTTP 方法：`POST`
- 请求参数（需登录）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `work_id` | number | 是 | 作品 id |
| `content` | string | 是 | 评论内容，1-500 字 |

请求示例：

```
POST http://localhost:9523/api/comments/add
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{ "work_id": 7, "content": "写的很清楚，收藏了。" }
```

- 响应格式：`{ "code": 0, "msg": "评论发表成功", "data": { ...评论信息 } }`

响应示例：

```json
{
  "code": 0,
  "msg": "评论发表成功",
  "data": {
    "id": 13,
    "work_id": 7,
    "user_id": 11,
    "content": "写的很清楚，收藏了。",
    "created_at": "2026-12-07T06:12:35.000Z",
    "nickname": "接口自测用户",
    "avatar": null
  }
}
```

失败示例：

```json
{ "code": 401, "msg": "未登录，请先登录", "data": null }
```

```json
{ "code": 400, "msg": "评论内容不能为空", "data": null }
```

- 修改时间：2026-12-07

---

## 11. 图形验证码

- 接口路径：`/api/captcha`
- HTTP 方法：`GET`
- 请求参数：无

请求示例：

```
GET http://localhost:9523/api/captcha
```

- 响应格式：`{ "code": 0, "msg": "验证码获取成功", "data": { "key": "", "image": "", "expires_in": 300 } }`

响应示例：

```json
{
  "code": 0,
  "msg": "验证码获取成功",
  "data": {
    "key": "6b6c1082-e3d1-4132-9ead-7c05e932c806",
    "image": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmci...",
    "expires_in": 300
  }
}
```

说明：验证码由后端自行拼接 SVG 生成（不依赖第三方库），答案只存服务端内存，5 分钟过期，校验一次后立即失效；前端把 `image` 直接作为 `<img src>` 使用。

- 修改时间：2026-12-07

---

## 12. 用户登录

- 接口路径：`/api/user/login`
- HTTP 方法：`POST`
- 请求参数：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `username` | string | 是 | 用户名 |
| `password` | string | 是 | 密码（数据库中为 bcrypt 密文） |
| `captcha_key` | string | 是 | `/api/captcha` 返回的 key |
| `captcha_code` | string | 是 | 用户填写的验证码，不区分大小写 |

请求示例：

```json
{
  "username": "zhouyuxin",
  "password": "admin123",
  "captcha_key": "6b6c1082-e3d1-4132-9ead-7c05e932c806",
  "captcha_code": "A3DK"
}
```

- 响应格式：`{ "code": 0, "msg": "登录成功", "data": { "token": "", "user": {} } }`

响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "zhouyuxin",
      "nickname": "周雨欣",
      "email": "zhouyuxin@example.com",
      "avatar": null,
      "role": "admin",
      "status": 1,
      "created_at": "2026-10-08T01:12:00.000Z"
    }
  }
}
```

失败示例（验证码错误）：

```json
{ "code": 400, "msg": "验证码错误或已过期，请重新获取", "data": null }
```

失败示例（密码错误 / 用户不存在）：

```json
{ "code": 401, "msg": "用户名或密码错误", "data": null }
```

- 修改时间：2026-12-07

---

## 13. 用户注册

- 接口路径：`/api/user/register`
- HTTP 方法：`POST`
- 请求参数：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `username` | string | 是 | 4-16 位字母、数字或下划线 |
| `password` | string | 是 | 6-32 位 |
| `confirm_password` | string | 否 | 确认密码，传入时必须与 `password` 一致 |
| `nickname` | string | 否 | 昵称，默认取用户名，最长 32 字符 |
| `email` | string | 否 | 邮箱，需符合邮箱格式 |

请求示例：

```json
{
  "username": "zhou_test_23",
  "password": "123456",
  "confirm_password": "123456",
  "nickname": "接口自测用户",
  "email": "test23@example.com"
}
```

- 响应格式：`{ "code": 0, "msg": "注册成功，请登录", "data": { "user": {} } }`

响应示例：

```json
{
  "code": 0,
  "msg": "注册成功，请登录",
  "data": {
    "user": {
      "id": 11,
      "username": "zhou_test_23",
      "nickname": "接口自测用户",
      "email": "test23@example.com",
      "avatar": null,
      "role": "user",
      "status": 1,
      "created_at": "2026-12-07T06:11:02.000Z"
    }
  }
}
```

失败示例：

```json
{ "code": 400, "msg": "用户名已存在，请更换", "data": null }
```

```json
{ "code": 400, "msg": "两次输入的密码不一致", "data": null }
```

- 修改时间：2026-12-07

---

## 14. 用户名查重

- 接口路径：`/api/user/check`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `username` | string | 是 | 待检查的用户名 |

请求示例：

```
GET http://localhost:9523/api/user/check?username=zhouyuxin
```

- 响应格式：`{ "code": 0, "msg": "用户名已存在 / 用户名可用", "data": { "username": "", "exists": true } }`

响应示例：

```json
{ "code": 0, "msg": "用户名已存在", "data": { "username": "zhouyuxin", "exists": true } }
```

失败示例：

```json
{ "code": 400, "msg": "用户名不能为空", "data": null }
```

- 修改时间：2026-12-07

---

## 15. 当前用户资料

- 接口路径：`/api/user/profile`
- HTTP 方法：`GET`
- 请求参数：无（需登录，请求头 `Authorization: Bearer <token>`）

请求示例：

```
GET http://localhost:9523/api/user/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

- 响应格式：`{ "code": 0, "msg": "获取用户资料成功", "data": { "user": {}, "like_count": 0, "likes": [] } }`

响应示例：

```json
{
  "code": 0,
  "msg": "获取用户资料成功",
  "data": {
    "user": { "id": 3, "username": "lintongxue", "nickname": "林同学", "email": "lin@example.com", "avatar": null, "role": "user", "status": 1, "created_at": "2026-10-12T06:20:00.000Z" },
    "like_count": 1,
    "likes": [
      { "id": 1, "title": "响应式个人博客首页", "cover": "images/zhou_work_1.svg", "summary": "深色玻璃拟态风格的个人博客首页……", "category_name": "前端页面", "views": 286, "likes": 23, "liked_at": "2026-11-20T01:30:00.000Z" }
    ]
  }
}
```

失败示例：

```json
{ "code": 401, "msg": "未登录，请先登录", "data": null }
```

说明：`likes` 为最近 20 条收藏作品，供个人中心“我的收藏”渲染使用。

- 修改时间：2026-12-07

---

## 16. 修改用户资料

- 接口路径：`/api/user/profile`
- HTTP 方法：`PUT`
- 请求参数（需登录）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `nickname` | string | 否 | 昵称，最长 32 字符 |
| `email` | string | 否 | 邮箱，需符合邮箱格式 |
| `avatar` | string | 否 | 头像本地路径 |
| `old_password` | string | 否 | 原密码，修改密码时必填 |
| `new_password` | string | 否 | 新密码，6-32 位 |

请求示例：

```json
{
  "nickname": "周雨欣",
  "email": "zhouyuxin@example.com"
}
```

- 响应格式：`{ "code": 0, "msg": "资料修改成功", "data": { "user": {} } }`

响应示例：

```json
{
  "code": 0,
  "msg": "资料修改成功",
  "data": {
    "user": { "id": 3, "username": "lintongxue", "nickname": "周雨欣", "email": "zhouyuxin@example.com", "avatar": null, "role": "user", "status": 1, "created_at": "2026-10-12T06:20:00.000Z" }
  }
}
```

失败示例：

```json
{ "code": 400, "msg": "原密码错误", "data": null }
```

```json
{ "code": 400, "msg": "没有需要修改的内容", "data": null }
```

说明：`new_password` 会先校验 `old_password`，通过后用 bcrypt 重新加密写入；接口不返回密码字段。

- 修改时间：2026-12-07

---

## 17. 前台接口自测记录（2026-12-07）

自测方式：本地启动服务后按「成功 / 参数错误 / 未登录 / 不存在」四类分支逐条请求，共 41 项断言，全部通过。

| 接口 | 覆盖分支 | 结果 |
| --- | --- | --- |
| `/api/health` | 正常返回、数据库连接状态 | 通过 |
| `/api/works/list` | 默认分页、按分类筛选、分页条数 | 通过 |
| `/api/works/detail` | 正常返回并累加浏览量、缺 id（400）、id 不存在（404） | 通过 |
| `/api/works/search` | 关键词命中、空关键词（400） | 通过 |
| `/api/works/recommend` | 同分类补齐 4 条、id 不存在（404） | 通过 |
| `/api/works/like` | 收藏、取消收藏、未登录（401）、作品不存在（404） | 通过 |
| `/api/categories/list` | 8 个分类与作品数统计 | 通过 |
| `/api/comments/list` | 按作品分页、缺 work_id（400） | 通过 |
| `/api/comments/add` | 新增成功、未登录（401）、空内容（400） | 通过 |
| `/api/captcha` | 返回 key 与 SVG data URI、有效期 300 秒 | 通过 |
| `/api/user/register` | 注册成功、用户名非法、密码过短、两次密码不一致、用户名重复 | 通过 |
| `/api/user/check` | 已存在、可用、缺参数（400） | 通过 |
| `/api/user/login` | 登录成功、验证码错误（400）、密码错误（401）、用户不存在（401）、新密码可登录 | 通过 |
| `/api/user/profile`（GET） | 未登录（401）、正常返回含收藏列表 | 通过 |
| `/api/user/profile`（PUT） | 改昵称、邮箱非法（400）、缺原密码（400）、改密码后登录验证 | 通过 |

自测产生的临时用户、评论、收藏记录已清理，数据库表记录数保持 `zhou_users` 10、`zhou_comments` 12、`zhou_likes` 12。

---

## 18. 后台作品列表

- 接口路径：`/api/admin/works`
- HTTP 方法：`GET`
- 鉴权：需登录且 `role = admin`
- 请求参数：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `page` | number | 否 | 页码，默认 1 |
| `size` | number | 否 | 每页条数，默认 10 |
| `kw` | string | 否 | 关键词，匹配标题、技术栈、标签 |

请求示例：

```
GET http://localhost:9523/api/admin/works?page=1&size=5&kw=接口
Authorization: Bearer <token>
```

- 响应格式：`{ "code": 0, "msg": "获取作品列表成功", "data": { "list": [], "total": 12, "page": 1, "size": 5 } }`

响应示例：

```json
{
  "code": 0,
  "msg": "获取作品列表成功",
  "data": {
    "list": [
      { "id": 2, "title": "作品展示站前后端联调", "category_id": 8, "category_name": "全栈联调", "author_nickname": "周雨欣", "views": 194, "likes": 31, "status": 1, "created_at": "2026-11-26T07:30:00.000Z" }
    ],
    "total": 1,
    "page": 1,
    "size": 5
  }
}
```

说明：后台列表返回全部作品（含 `status = 0` 已下架），与前台列表区分。

失败示例：

```json
{ "code": 401, "msg": "未登录，请先登录", "data": null }
```

```json
{ "code": 403, "msg": "无管理员权限", "data": null }
```

- 修改时间：2026-12-07

---

## 19. 后台新增作品

- 接口路径：`/api/admin/works`
- HTTP 方法：`POST`
- 鉴权：需登录且 `role = admin`

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `title` | string | 是 | 标题，≤120 字符 |
| `summary` | string | 是 | 摘要，≤255 字符 |
| `category_id` | number | 是 | 所属分类，必须存在 |
| `content` | string | 否 | 详情正文 |
| `cover` | string | 否 | 封面本地路径 |
| `tech_stack` | string | 否 | 技术栈，逗号分隔 |
| `tags` | string | 否 | 标签，逗号分隔 |
| `demo_url` / `repo_url` | string | 否 | 演示 / 仓库链接 |
| `status` | number | 否 | 1 发布（默认）、0 下架 |

请求示例：

```json
{
  "title": "自测作品标题",
  "summary": "自测摘要",
  "content": "自测详情内容",
  "category_id": 1,
  "tech_stack": "HTML,CSS",
  "tags": "自测",
  "status": 1
}
```

- 响应格式：`{ "code": 0, "msg": "新增作品成功", "data": { ...作品详情 } }`

响应示例：

```json
{
  "code": 0,
  "msg": "新增作品成功",
  "data": { "id": 13, "title": "自测作品标题", "summary": "自测摘要", "category_id": 1, "category_name": "前端页面", "author_id": 1, "author_nickname": "周雨欣", "views": 0, "likes": 0, "status": 1 }
}
```

失败示例：

```json
{ "code": 400, "msg": "作品标题不能为空", "data": null }
```

```json
{ "code": 400, "msg": "所属分类不存在", "data": null }
```

```json
{ "code": 400, "msg": "状态只能是 0（下架）或 1（发布）", "data": null }
```

说明：作者取当前登录管理员；新增后前台 `/api/works/list` 可立即查到（`status = 1` 时）。

- 修改时间：2026-12-07

---

## 20. 后台修改作品

- 接口路径：`/api/admin/works/:id`
- HTTP 方法：`PUT`
- 鉴权：需登录且 `role = admin`
- 请求参数：路径参数 `id` 为作品 id；请求体字段同「后台新增作品」，均为可选，只更新传入的字段

请求示例：

```
PUT http://localhost:9523/api/admin/works/13
Authorization: Bearer <token>
Content-Type: application/json

{ "title": "自测作品标题（已改）", "status": 0 }
```

- 响应格式：`{ "code": 0, "msg": "修改作品成功", "data": { ...作品详情 } }`

响应示例：

```json
{
  "code": 0,
  "msg": "修改作品成功",
  "data": { "id": 13, "title": "自测作品标题（已改）", "status": 0, "category_name": "前端页面" }
}
```

失败示例：

```json
{ "code": 404, "msg": "作品不存在", "data": null }
```

```json
{ "code": 400, "msg": "没有需要修改的内容", "data": null }
```

- 修改时间：2026-12-07

---

## 21. 后台删除作品

- 接口路径：`/api/admin/works/:id`
- HTTP 方法：`DELETE`
- 鉴权：需登录且 `role = admin`

请求示例：

```
DELETE http://localhost:9523/api/admin/works/13
Authorization: Bearer <token>
```

- 响应格式：`{ "code": 0, "msg": "删除作品成功", "data": { "id": 13 } }`

响应示例：

```json
{ "code": 0, "msg": "删除作品成功", "data": { "id": 13 } }
```

失败示例：

```json
{ "code": 404, "msg": "作品不存在", "data": null }
```

说明：后台删除为物理删除，该作品的评论与收藏记录随外键级联删除。

- 修改时间：2026-12-07

---

## 22. 后台分类列表

- 接口路径：`/api/admin/categories`
- HTTP 方法：`GET`
- 鉴权：需登录且 `role = admin`

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `page` | number | 否 | 页码，默认 1 |
| `size` | number | 否 | 每页条数，默认 10 |
| `kw` | string | 否 | 分类名称关键词 |

请求示例：

```
GET http://localhost:9523/api/admin/categories?page=1&size=10
Authorization: Bearer <token>
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取分类列表成功",
  "data": {
    "list": [
      { "id": 1, "name": "前端页面", "description": "使用原生 HTML/CSS 完成的响应式页面", "sort_order": 1, "work_count": 3 }
    ],
    "total": 8,
    "page": 1,
    "size": 10
  }
}
```

- 修改时间：2026-12-07

---

## 23. 后台新增分类

- 接口路径：`/api/admin/categories`
- HTTP 方法：`POST`
- 鉴权：需登录且 `role = admin`

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `name` | string | 是 | 分类名称，唯一，≤32 字符 |
| `description` | string | 否 | 分类说明，≤255 字符 |
| `sort_order` | number | 否 | 排序值，默认 0 |

请求示例：

```json
{ "name": "自测分类", "description": "自测用分类", "sort_order": 99 }
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "新增分类成功",
  "data": { "id": 10, "name": "自测分类", "description": "自测用分类", "sort_order": 99 }
}
```

失败示例：

```json
{ "code": 400, "msg": "分类名称已存在", "data": null }
```

- 修改时间：2026-12-07

---

## 24. 后台修改分类

- 接口路径：`/api/admin/categories/:id`
- HTTP 方法：`PUT`
- 鉴权：需登录且 `role = admin`
- 请求参数：`name` / `description` / `sort_order` 均可选，只更新传入字段

请求示例：

```json
{ "name": "自测分类（已改）", "sort_order": 100 }
```

- 响应示例：

```json
{ "code": 0, "msg": "修改分类成功", "data": { "id": 10, "name": "自测分类（已改）", "sort_order": 100 } }
```

失败示例：

```json
{ "code": 404, "msg": "分类不存在", "data": null }
```

- 修改时间：2026-12-07

---

## 25. 后台删除分类

- 接口路径：`/api/admin/categories/:id`
- HTTP 方法：`DELETE`
- 鉴权：需登录且 `role = admin`

请求示例：

```
DELETE http://localhost:9523/api/admin/categories/10
Authorization: Bearer <token>
```

- 响应示例：

```json
{ "code": 0, "msg": "删除分类成功", "data": { "id": 10 } }
```

失败示例（分类下仍有作品）：

```json
{ "code": 400, "msg": "该分类下还有 3 件作品，请先转移或删除", "data": null }
```

- 修改时间：2026-12-07

---

## 26. 后台用户列表

- 接口路径：`/api/admin/users`
- HTTP 方法：`GET`
- 鉴权：需登录且 `role = admin`

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `page` | number | 否 | 页码，默认 1 |
| `size` | number | 否 | 每页条数，默认 10 |
| `kw` | string | 否 | 用户名 / 昵称关键词 |

请求示例：

```
GET http://localhost:9523/api/admin/users?page=1&size=5&kw=林同学
Authorization: Bearer <token>
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取用户列表成功",
  "data": {
    "list": [
      { "id": 3, "username": "lintongxue", "nickname": "林同学", "email": "lin@example.com", "avatar": null, "role": "user", "status": 1, "created_at": "2026-10-12T06:20:00.000Z" }
    ],
    "total": 1,
    "page": 1,
    "size": 5
  }
}
```

说明：接口不返回密码字段。

- 修改时间：2026-12-07

---

## 27. 后台新增用户

- 接口路径：`/api/admin/users`
- HTTP 方法：`POST`
- 鉴权：需登录且 `role = admin`

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `username` | string | 是 | 4-16 位字母、数字或下划线，唯一 |
| `password` | string | 是 | 6-32 位，入库前 bcrypt 加密 |
| `nickname` | string | 否 | 昵称，默认取用户名 |
| `email` | string | 否 | 邮箱 |
| `role` | string | 否 | `user`（默认）/ `admin` |
| `status` | number | 否 | 1 正常（默认）/ 0 禁用 |

请求示例：

```json
{ "username": "zhou_admin_test", "password": "123456", "nickname": "后台自测用户", "email": "admin_test@example.com", "role": "user", "status": 1 }
```

- 响应示例：

```json
{ "code": 0, "msg": "新增用户成功", "data": { "id": 13, "username": "zhou_admin_test", "nickname": "后台自测用户", "role": "user", "status": 1 } }
```

失败示例：

```json
{ "code": 400, "msg": "用户名已存在，请更换", "data": null }
```

- 修改时间：2026-12-07

---

## 28. 后台修改用户

- 接口路径：`/api/admin/users/:id`
- HTTP 方法：`PUT`
- 鉴权：需登录且 `role = admin`

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `nickname` / `email` / `avatar` | string | 否 | 资料字段 |
| `role` | string | 否 | `user` / `admin`，不能修改当前登录账号的角色 |
| `status` | number | 否 | 0 / 1，不能禁用当前登录账号 |
| `password` | string | 否 | 新密码，6-32 位 |

请求示例：

```json
{ "nickname": "后台自测用户（已改）", "status": 0 }
```

- 响应示例：

```json
{ "code": 0, "msg": "修改用户成功", "data": { "id": 13, "username": "zhou_admin_test", "nickname": "后台自测用户（已改）", "status": 0 } }
```

失败示例：

```json
{ "code": 400, "msg": "不能修改当前登录账号的角色", "data": null }
```

```json
{ "code": 400, "msg": "不能禁用当前登录账号", "data": null }
```

- 修改时间：2026-12-07

---

## 29. 后台删除用户

- 接口路径：`/api/admin/users/:id`
- HTTP 方法：`DELETE`
- 鉴权：需登录且 `role = admin`

请求示例：

```
DELETE http://localhost:9523/api/admin/users/13
Authorization: Bearer <token>
```

- 响应示例：

```json
{ "code": 0, "msg": "删除用户成功", "data": { "id": 13 } }
```

失败示例（删除自己）：

```json
{ "code": 400, "msg": "不能删除当前登录账号", "data": null }
```

失败示例（存在关联作品或评论）：

```json
{ "code": 400, "msg": "该用户已发布作品或发表评论，无法删除", "data": null }
```

- 修改时间：2026-12-07

---

## 30. 仪表盘统计

- 接口路径：`/api/admin/stat/overview`
- HTTP 方法：`GET`
- 鉴权：需登录且 `role = admin`
- 请求参数：无

请求示例：

```
GET http://localhost:9523/api/admin/stat/overview
Authorization: Bearer <token>
```

- 响应格式：`{ "code": 0, "msg": "获取统计数据成功", "data": { "totals": {}, "category_stats": [], "recent_stats": [], "top_works": [] } }`

响应示例：

```json
{
  "code": 0,
  "msg": "获取统计数据成功",
  "data": {
    "totals": { "users": 10, "works": 12, "categories": 8, "comments": 12, "likes": 12, "views": 1748 },
    "category_stats": [
      { "id": 1, "name": "前端页面", "count": 3 },
      { "id": 2, "name": "课程项目", "count": 2 },
      { "id": 3, "name": "UI 设计", "count": 1 },
      { "id": 4, "name": "工具作品", "count": 1 },
      { "id": 5, "name": "练习组件", "count": 2 },
      { "id": 6, "name": "Canvas 动画", "count": 1 },
      { "id": 7, "name": "数据可视化", "count": 1 },
      { "id": 8, "name": "全栈联调", "count": 1 }
    ],
    "recent_stats": [
      { "date": "2026-12-01", "count": 1 },
      { "date": "2026-12-02", "count": 1 },
      { "date": "2026-12-03", "count": 0 },
      { "date": "2026-12-04", "count": 1 },
      { "date": "2026-12-05", "count": 1 },
      { "date": "2026-12-06", "count": 0 },
      { "date": "2026-12-07", "count": 0 }
    ],
    "top_works": [
      { "id": 1, "title": "响应式个人博客首页", "views": 288, "likes": 23 },
      { "id": 6, "title": "学生信息管理表格", "views": 203, "likes": 17 },
      { "id": 2, "title": "作品展示站前后端联调", "views": 194, "likes": 31 },
      { "id": 7, "title": "Canvas 粒子背景实验", "views": 168, "likes": 21 },
      { "id": 4, "title": "原生轮播图组件", "views": 153, "likes": 19 }
    ]
  }
}
```

说明：`recent_stats` 固定返回近 7 天（含当天），无新增作品的日期补 `count: 0`，可直接作为 ECharts 折线图数据源；`category_stats` 用于柱状图/饼图。

- 修改时间：2026-12-07

---

## 31. 后台接口自测记录（2026-12-07）

自测方式：本地启动服务后覆盖「401 未登录 / 403 非管理员 / 400 参数错误 / 404 不存在 / 正常增删改查」五类分支，共 36 项断言，全部通过。

| 接口 | 覆盖分支 | 结果 |
| --- | --- | --- |
| `/api/admin/works` | 无 token（401）、普通用户（403）、列表、关键词搜索 | 通过 |
| `/api/admin/works`（POST） | 新增成功、缺标题（400）、分类不存在（400）、状态非法（400）、新增后前台可见 | 通过 |
| `/api/admin/works/:id`（PUT） | 修改成功、id 不存在（404） | 通过 |
| `/api/admin/works/:id`（DELETE） | 删除成功、重复删除（404） | 通过 |
| `/api/admin/categories` | 列表 8 条 | 通过 |
| `/api/admin/categories`（POST） | 新增成功、名称为空（400）、名称重复（400） | 通过 |
| `/api/admin/categories/:id`（PUT） | 修改成功 | 通过 |
| `/api/admin/categories/:id`（DELETE） | 有作品拒删（400）、空分类删除成功 | 通过 |
| `/api/admin/users` | 列表 10 条且不含密码、昵称搜索 | 通过 |
| `/api/admin/users`（POST） | 新增成功、用户名非法（400）、用户名重复（400） | 通过 |
| `/api/admin/users/:id`（PUT） | 修改成功、降级自己（400）、禁用自己（400）、id 不存在（404） | 通过 |
| `/api/admin/users/:id`（DELETE） | 删除自己（400）、有关联数据（400）、删除成功 | 通过 |
| `/api/admin/stat/overview` | 总计、8 个分类、近 7 天、浏览量前 5 | 通过 |

自测产生的作品、分类、用户均已通过接口删除，复核数据保持 `zhou_works` 12、`zhou_categories` 8、`zhou_users` 10。

---

## 32. 站内助手对话（大模型代理）

- 接口路径：`/api/llm/chat`
- HTTP 方法：`POST`
- 请求参数（`Content-Type: application/json`）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `message` | string | 是 | 用户问题，1-500 字 |
| `history` | array | 否 | 历史对话，最多取最近 6 条，元素为 `{ role, content }`，role 只能为 `user` / `assistant` |

请求示例：

```json
{
  "message": "推荐几个作品",
  "history": [
    { "role": "user", "content": "你好" },
    { "role": "assistant", "content": "你好，我是站内助手。" }
  ]
}
```

- 响应格式：`{ "code": 0, "msg": "提示信息", "data": { "reply": "", "source": "api|local" } }`

成功示例（已配置密钥，走真实大模型）：

```json
{
  "code": 0,
  "msg": "大模型回复成功",
  "data": { "reply": "推荐看看「作品展示站前后端联调」和「Canvas 粒子背景实验」……", "source": "api" }
}
```

成功示例（未配置密钥或调用失败，降级为本地知识库）：

```json
{
  "code": 0,
  "msg": "未配置大模型密钥，已返回本地回答",
  "data": {
    "reply": "本站共收录 12 个作品，分为前端页面、课程项目、UI 设计……",
    "source": "local"
  }
}
```

失败示例（问题为空）：

```json
{ "code": 400, "msg": "请输入问题内容", "data": null }
```

说明：密钥只放在 `backend/.env`（`LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL`），接口按 OpenAI 兼容格式请求，超时 20 秒；任何异常都会降级为本地知识库回答，保证演示不中断。

- 修改时间：2026-12-07
