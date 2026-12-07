/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图形验证码路由，由 app.js 以 /api 为前缀挂载
 */

const express = require('express');
const { zhouGetCaptcha } = require('../controllers/zhou_captcha_controller');

const zhouCaptchaRouter = express.Router();

zhouCaptchaRouter.get('/captcha', zhouGetCaptcha);

module.exports = zhouCaptchaRouter;
