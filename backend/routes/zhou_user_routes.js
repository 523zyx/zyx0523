/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户相关路由（登录、注册、查重、当前用户、修改资料），由 app.js 以 /api 为前缀挂载
 */

const express = require('express');
const { zhouAuthRequired } = require('../middlewares/zhou_auth_middleware');
const {
  zhouLogin,
  zhouRegister,
  zhouCheckUsername,
  zhouGetProfile,
  zhouUpdateProfile
} = require('../controllers/zhou_user_controller');

const zhouUserRouter = express.Router();

zhouUserRouter.post('/user/login', zhouLogin);
zhouUserRouter.post('/user/register', zhouRegister);
zhouUserRouter.get('/user/check', zhouCheckUsername);
zhouUserRouter.get('/user/profile', zhouAuthRequired, zhouGetProfile);
zhouUserRouter.put('/user/profile', zhouAuthRequired, zhouUpdateProfile);

module.exports = zhouUserRouter;
