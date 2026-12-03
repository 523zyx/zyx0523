/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：系统状态路由，由 app.js 以 /api 为前缀挂载
 */

const express = require('express');
const { zhouGetHealth } = require('../controllers/zhou_health_controller');

const zhouHealthRouter = express.Router();

zhouHealthRouter.get('/health', zhouGetHealth);

module.exports = zhouHealthRouter;
