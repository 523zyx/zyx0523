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
