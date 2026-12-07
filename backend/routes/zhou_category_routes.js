/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：分类相关路由，由 app.js 以 /api 为前缀挂载
 */

const express = require('express');
const { zhouGetCategoryList } = require('../controllers/zhou_category_controller');

const zhouCategoryRouter = express.Router();

zhouCategoryRouter.get('/categories/list', zhouGetCategoryList);

module.exports = zhouCategoryRouter;
