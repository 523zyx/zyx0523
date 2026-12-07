/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理路由，全部接口经 zhouAdminRequired 校验（需登录且 role = admin）
 */

const express = require('express');
const { zhouAdminRequired } = require('../middlewares/zhou_auth_middleware');
const {
  zhouGetAdminWorks,
  zhouCreateAdminWork,
  zhouUpdateAdminWork,
  zhouDeleteAdminWork
} = require('../controllers/zhou_admin_work_controller');
const {
  zhouGetAdminCategories,
  zhouCreateAdminCategory,
  zhouUpdateAdminCategory,
  zhouDeleteAdminCategory
} = require('../controllers/zhou_admin_category_controller');
const {
  zhouGetAdminUsers,
  zhouCreateAdminUser,
  zhouUpdateAdminUser,
  zhouDeleteAdminUser
} = require('../controllers/zhou_admin_user_controller');
const { zhouGetStatOverview } = require('../controllers/zhou_stat_controller');

const zhouAdminRouter = express.Router();

// 所有后台接口统一鉴权：未登录 401，非管理员 403
zhouAdminRouter.use('/admin', zhouAdminRequired);

// 作品管理
zhouAdminRouter.get('/admin/works', zhouGetAdminWorks);
zhouAdminRouter.post('/admin/works', zhouCreateAdminWork);
zhouAdminRouter.put('/admin/works/:id', zhouUpdateAdminWork);
zhouAdminRouter.delete('/admin/works/:id', zhouDeleteAdminWork);

// 分类管理
zhouAdminRouter.get('/admin/categories', zhouGetAdminCategories);
zhouAdminRouter.post('/admin/categories', zhouCreateAdminCategory);
zhouAdminRouter.put('/admin/categories/:id', zhouUpdateAdminCategory);
zhouAdminRouter.delete('/admin/categories/:id', zhouDeleteAdminCategory);

// 用户管理
zhouAdminRouter.get('/admin/users', zhouGetAdminUsers);
zhouAdminRouter.post('/admin/users', zhouCreateAdminUser);
zhouAdminRouter.put('/admin/users/:id', zhouUpdateAdminUser);
zhouAdminRouter.delete('/admin/users/:id', zhouDeleteAdminUser);

// 仪表盘统计
zhouAdminRouter.get('/admin/stat/overview', zhouGetStatOverview);

module.exports = zhouAdminRouter;
