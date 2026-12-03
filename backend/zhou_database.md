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
