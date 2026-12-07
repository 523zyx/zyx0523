/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台分类管理控制器，负责分类的分页查询、新增、修改、删除
 */

const { zhouSuccess, zhouFail, zhouPage, zhouParsePage } = require('../utils/zhou_response');
const zhouCategoryModel = require('../models/zhou_category_model');

/**
 * GET /api/admin/categories?page=1&size=10&kw=
 * 分页查询分类，附带各分类作品数
 */
async function zhouGetAdminCategories(req, res) {
  try {
    const zhouPageInfo = zhouParsePage(req.query, 10);
    const zhouResult = await zhouCategoryModel.zhouFindCategoriesForAdmin({
      keyword: req.query.kw || '',
      offset: zhouPageInfo.offset,
      size: zhouPageInfo.size
    });

    console.log('[后台分类列表] 第' + zhouPageInfo.page + '页 共' + zhouResult.total + '条');

    return zhouSuccess(
      res,
      zhouPage(zhouResult.list, zhouResult.total, zhouPageInfo.page, zhouPageInfo.size),
      '获取分类列表成功'
    );
  } catch (zhouErr) {
    console.error('[后台分类列表失败]', zhouErr);
    return zhouFail(res, 500, '获取分类列表失败');
  }
}

/**
 * POST /api/admin/categories
 * 新增分类，名称唯一
 */
async function zhouCreateAdminCategory(req, res) {
  const zhouName = (req.body.name || '').trim();
  const zhouDescription = (req.body.description || '').trim();
  const zhouSortOrder = parseInt(req.body.sort_order, 10) || 0;

  if (!zhouName) {
    console.error('[参数校验失败] POST /api/admin/categories 名称为空');
    return zhouFail(res, 400, '分类名称不能为空');
  }

  if (zhouName.length > 32) {
    console.error('[参数校验失败] POST /api/admin/categories 名称过长');
    return zhouFail(res, 400, '分类名称不能超过 32 个字符');
  }

  if (zhouDescription.length > 255) {
    console.error('[参数校验失败] POST /api/admin/categories 说明过长');
    return zhouFail(res, 400, '分类说明不能超过 255 个字符');
  }

  try {
    const zhouCategoryId = await zhouCategoryModel.zhouCreateCategory({
      name: zhouName,
      description: zhouDescription,
      sort_order: zhouSortOrder
    });

    const zhouCategory = await zhouCategoryModel.zhouFindCategoryById(zhouCategoryId);

    console.log('[后台新增分类] id=' + zhouCategoryId + ' 名称=' + zhouName);

    return zhouSuccess(res, zhouCategory, '新增分类成功');
  } catch (zhouErr) {
    if (zhouErr && zhouErr.code === 'ER_DUP_ENTRY') {
      console.error('[后台新增分类失败] 名称重复：' + zhouName);
      return zhouFail(res, 400, '分类名称已存在');
    }
    console.error('[后台新增分类失败]', zhouErr);
    return zhouFail(res, 500, '新增分类失败');
  }
}

/**
 * PUT /api/admin/categories/:id
 * 修改分类，只更新传入的字段
 */
async function zhouUpdateAdminCategory(req, res) {
  const zhouCategoryId = parseInt(req.params.id, 10);

  if (!zhouCategoryId || zhouCategoryId <= 0) {
    console.error('[参数校验失败] PUT /api/admin/categories/' + req.params.id);
    return zhouFail(res, 400, '分类 id 不合法');
  }

  const zhouData = {};

  if (req.body.name !== undefined) {
    const zhouName = String(req.body.name).trim();
    if (!zhouName) {
      return zhouFail(res, 400, '分类名称不能为空');
    }
    if (zhouName.length > 32) {
      return zhouFail(res, 400, '分类名称不能超过 32 个字符');
    }
    zhouData.name = zhouName;
  }

  if (req.body.description !== undefined) {
    const zhouDescription = String(req.body.description).trim();
    if (zhouDescription.length > 255) {
      return zhouFail(res, 400, '分类说明不能超过 255 个字符');
    }
    zhouData.description = zhouDescription;
  }

  if (req.body.sort_order !== undefined) {
    zhouData.sort_order = parseInt(req.body.sort_order, 10) || 0;
  }

  if (Object.keys(zhouData).length === 0) {
    console.error('[参数校验失败] PUT /api/admin/categories/' + zhouCategoryId + ' 无字段');
    return zhouFail(res, 400, '没有需要修改的内容');
  }

  try {
    const zhouExisting = await zhouCategoryModel.zhouFindCategoryById(zhouCategoryId);

    if (!zhouExisting) {
      console.error('[分类不存在] PUT /api/admin/categories/' + zhouCategoryId);
      return zhouFail(res, 404, '分类不存在');
    }

    await zhouCategoryModel.zhouUpdateCategory(zhouCategoryId, zhouData);
    const zhouCategory = await zhouCategoryModel.zhouFindCategoryById(zhouCategoryId);

    console.log('[后台修改分类] id=' + zhouCategoryId + ' 字段=' + Object.keys(zhouData).join(','));

    return zhouSuccess(res, zhouCategory, '修改分类成功');
  } catch (zhouErr) {
    if (zhouErr && zhouErr.code === 'ER_DUP_ENTRY') {
      console.error('[后台修改分类失败] 名称重复');
      return zhouFail(res, 400, '分类名称已存在');
    }
    console.error('[后台修改分类失败]', zhouErr);
    return zhouFail(res, 500, '修改分类失败');
  }
}

/**
 * DELETE /api/admin/categories/:id
 * 删除分类，分类下仍有作品时禁止删除
 */
async function zhouDeleteAdminCategory(req, res) {
  const zhouCategoryId = parseInt(req.params.id, 10);

  if (!zhouCategoryId || zhouCategoryId <= 0) {
    console.error('[参数校验失败] DELETE /api/admin/categories/' + req.params.id);
    return zhouFail(res, 400, '分类 id 不合法');
  }

  try {
    const zhouExisting = await zhouCategoryModel.zhouFindCategoryById(zhouCategoryId);

    if (!zhouExisting) {
      console.error('[分类不存在] DELETE /api/admin/categories/' + zhouCategoryId);
      return zhouFail(res, 404, '分类不存在');
    }

    const zhouWorkCount = await zhouCategoryModel.zhouCountWorksByCategory(zhouCategoryId);

    if (zhouWorkCount > 0) {
      console.error('[后台删除分类失败] 分类下有作品：id=' + zhouCategoryId + ' 数量=' + zhouWorkCount);
      return zhouFail(res, 400, '该分类下还有 ' + zhouWorkCount + ' 件作品，请先转移或删除');
    }

    await zhouCategoryModel.zhouDeleteCategory(zhouCategoryId);

    console.log('[后台删除分类] id=' + zhouCategoryId + ' 名称=' + zhouExisting.name);

    return zhouSuccess(res, { id: zhouCategoryId }, '删除分类成功');
  } catch (zhouErr) {
    console.error('[后台删除分类失败]', zhouErr);
    return zhouFail(res, 500, '删除分类失败');
  }
}

module.exports = {
  zhouGetAdminCategories,
  zhouCreateAdminCategory,
  zhouUpdateAdminCategory,
  zhouDeleteAdminCategory
};
