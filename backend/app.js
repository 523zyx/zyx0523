/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后端入口，端口固定 9523，统一以 /api 为接口前缀，并托管 frontend/ 目录
 */

const path = require('path');
const express = require('express');
const cors = require('cors');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const zhouHealthRouter = require('./routes/zhou_health_routes');
const zhouDatabaseRouter = require('./routes/zhou_database_routes');

const zhouApp = express();
const ZHOU_PORT = Number(process.env.PORT) || 9523;

// 支持所有跨域访问
zhouApp.use(cors());
zhouApp.use(express.json());
zhouApp.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
zhouApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 业务接口统一挂载在 /api 下
zhouApp.use('/api', zhouHealthRouter);
zhouApp.use('/api', zhouDatabaseRouter);

// 未匹配的接口统一返回 404
zhouApp.use((req, res) => {
  console.error('[接口不存在] ' + req.method + ' ' + req.originalUrl);
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 统一错误处理
zhouApp.use((zhouErr, req, res, next) => {
  console.error('[服务端错误]', zhouErr);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

zhouApp.listen(ZHOU_PORT, () => {
  console.log('姓名：周雨欣 | 学号：24001010523');
  console.log('服务已启动：http://localhost:' + ZHOU_PORT);
});
