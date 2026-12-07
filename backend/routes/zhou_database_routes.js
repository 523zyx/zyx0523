/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库相关路由，由 app.js 以 /api 为前缀挂载
 */

const express = require('express');
const { zhouConnectDatabase } = require('../controllers/zhou_database_controller');

const zhouDatabaseRouter = express.Router();

zhouDatabaseRouter.post('/database/connect', zhouConnectDatabase);

module.exports = zhouDatabaseRouter;
