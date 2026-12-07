/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：分类控制器，返回全部分类及各分类下的已发布作品数
 */

const { zhouSuccess, zhouFail } = require('../utils/zhou_response');
const zhouCategoryModel = require('../models/zhou_category_model');

/**
 * GET /api/categories/list
 * 查询全部分类（按 sort_order 排序）并附带作品数
 */
async function zhouGetCategoryList(req, res) {
  try {
    const zhouList = await zhouCategoryModel.zhouFindCategories();

    console.log('[分类列表] 共' + zhouList.length + '个分类');

    return zhouSuccess(res, { list: zhouList, total: zhouList.length }, '获取分类列表成功');
  } catch (zhouErr) {
    console.error('[分类列表失败]', zhouErr);
    return zhouFail(res, 500, '获取分类列表失败');
  }
}

module.exports = { zhouGetCategoryList };
