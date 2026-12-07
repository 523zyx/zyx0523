/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：作品相关路由，由 app.js 以 /api 为前缀挂载
 */

const express = require('express');
const { zhouAuthRequired, zhouOptionalAuth } = require('../middlewares/zhou_auth_middleware');
const {
  zhouGetWorkList,
  zhouGetWorkDetail,
  zhouSearchWorks,
  zhouGetRecommendWorks,
  zhouToggleWorkLike
} = require('../controllers/zhou_work_controller');

const zhouWorkRouter = express.Router();

zhouWorkRouter.get('/works/list', zhouGetWorkList);
zhouWorkRouter.get('/works/search', zhouSearchWorks);
zhouWorkRouter.get('/works/recommend', zhouGetRecommendWorks);
zhouWorkRouter.get('/works/detail', zhouOptionalAuth, zhouGetWorkDetail);
zhouWorkRouter.post('/works/like', zhouAuthRequired, zhouToggleWorkLike);

module.exports = zhouWorkRouter;
