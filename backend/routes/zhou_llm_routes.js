/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：大模型对话路由，由 app.js 以 /api 为前缀挂载
 */

const express = require('express');
const { zhouChat } = require('../controllers/zhou_llm_controller');

const zhouLlmRouter = express.Router();

zhouLlmRouter.post('/llm/chat', zhouChat);

module.exports = zhouLlmRouter;
