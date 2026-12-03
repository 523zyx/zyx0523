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
