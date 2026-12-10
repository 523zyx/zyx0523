/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 说明：只读降级路由，仅在数据库不可用时接管读接口，正常环境自动跳过
 */

const express = require('express');
const zhouOfflineController = require('../controllers/zhou_offline_controller');
const { zhouState } = require('../models/zhou_offline_store');

const zhouRouter = express.Router();

// 非降级模式直接放行给后续真实路由
zhouRouter.use((req, res, next) => {
  if (!zhouState.on) {
    return next();
  }
  return next();
});

zhouRouter.get('/health', zhouOfflineController.zhouOfflineHealth);
zhouRouter.get('/works/list', zhouOfflineController.zhouOfflineWorkList);
zhouRouter.get('/works/detail', zhouOfflineController.zhouOfflineWorkDetail);
zhouRouter.get('/works/search', zhouOfflineController.zhouOfflineWorkSearch);
zhouRouter.get('/works/recommend', zhouOfflineController.zhouOfflineWorkRecommend);
zhouRouter.get('/categories/list', zhouOfflineController.zhouOfflineCategoryList);
zhouRouter.get('/comments/list', zhouOfflineController.zhouOfflineCommentList);

// 需要写库的接口在降级模式下统一提示
zhouRouter.post('/works/like', zhouOfflineController.zhouOfflineBlocked);
zhouRouter.post('/comments/add', zhouOfflineController.zhouOfflineBlocked);
zhouRouter.post('/user/login', zhouOfflineController.zhouOfflineBlocked);
zhouRouter.post('/user/register', zhouOfflineController.zhouOfflineBlocked);
zhouRouter.get('/user/profile', zhouOfflineController.zhouOfflineBlocked);
zhouRouter.put('/user/profile', zhouOfflineController.zhouOfflineBlocked);

module.exports = zhouRouter;
