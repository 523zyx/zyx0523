/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：评论相关路由，由 app.js 以 /api 为前缀挂载
 */

const express = require('express');
const { zhouAuthRequired } = require('../middlewares/zhou_auth_middleware');
const { zhouGetCommentList, zhouAddComment } = require('../controllers/zhou_comment_controller');

const zhouCommentRouter = express.Router();

zhouCommentRouter.get('/comments/list', zhouGetCommentList);
zhouCommentRouter.post('/comments/add', zhouAuthRequired, zhouAddComment);

module.exports = zhouCommentRouter;
