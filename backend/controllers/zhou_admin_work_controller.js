/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台作品管理控制器，负责作品的分页查询、新增、修改、删除与字段校验
 */

const { zhouSuccess, zhouFail, zhouPage, zhouParsePage } = require('../utils/zhou_response');
const zhouWorkModel = require('../models/zhou_work_model');
const zhouCategoryModel = require('../models/zhou_category_model');

/**
 * 校验作品表单字段，返回错误提示（无错误返回空串）
 * @param {Object} zhouBody 请求体
 * @param {boolean} zhouIsCreate 是否为新增（新增时标题、摘要、分类必填）
 * @returns {string} 错误提示
 */
function zhouValidateWork(zhouBody, zhouIsCreate) {
  const zhouTitle = (zhouBody.title || '').trim();
  const zhouSummary = (zhouBody.summary || '').trim();

  if (zhouIsCreate && !zhouTitle) {
    return '作品标题不能为空';
  }
  if (zhouTitle && zhouTitle.length > 120) {
    return '作品标题不能超过 120 个字符';
  }
  if (zhouIsCreate && !zhouSummary) {
    return '作品摘要不能为空';
  }
  if (zhouSummary && zhouSummary.length > 255) {
    return '作品摘要不能超过 255 个字符';
  }
  if (zhouBody.category_id !== undefined) {
    const zhouCategoryId = parseInt(zhouBody.category_id, 10);
    if (!zhouCategoryId || zhouCategoryId <= 0) {
      return '所属分类不合法';
    }
  }
  if (zhouIsCreate && zhouBody.category_id === undefined) {
    return '所属分类不能为空';
  }
  if (zhouBody.status !== undefined && [0, 1].indexOf(Number(zhouBody.status)) === -1) {
    return '状态只能是 0（下架）或 1（发布）';
  }
  if (zhouBody.demo_url && String(zhouBody.demo_url).length > 255) {
    return '演示链接不能超过 255 个字符';
  }
  if (zhouBody.repo_url && String(zhouBody.repo_url).length > 255) {
    return '仓库链接不能超过 255 个字符';
  }
  return '';
}

/**
 * 组装允许写入数据库的作品字段
 * @param {Object} zhouBody 请求体
 * @returns {Object} 作品字段
 */
function zhouPickWorkFields(zhouBody) {
  const zhouData = {};

  ['title', 'summary', 'content', 'tech_stack', 'tags'].forEach(function (zhouField) {
    if (zhouBody[zhouField] !== undefined) {
      zhouData[zhouField] = String(zhouBody[zhouField]).trim();
    }
  });

  ['cover', 'demo_url', 'repo_url'].forEach(function (zhouField) {
    if (zhouBody[zhouField] !== undefined) {
      const zhouValue = String(zhouBody[zhouField]).trim();
      zhouData[zhouField] = zhouValue || null;
    }
  });

  if (zhouBody.category_id !== undefined) {
    zhouData.category_id = parseInt(zhouBody.category_id, 10);
  }

  if (zhouBody.status !== undefined) {
    zhouData.status = Number(zhouBody.status);
  }

  return zhouData;
}

/**
 * GET /api/admin/works?page=1&size=10&kw=
 * 分页查询全部作品（含下架），支持标题/技术栈/标签关键词
 */
async function zhouGetAdminWorks(req, res) {
  try {
    const zhouPageInfo = zhouParsePage(req.query, 10);
    const zhouResult = await zhouWorkModel.zhouFindWorksForAdmin({
      keyword: req.query.kw || '',
      offset: zhouPageInfo.offset,
      size: zhouPageInfo.size
    });

    console.log('[后台作品列表] 第' + zhouPageInfo.page + '页 共' + zhouResult.total + '条');

    return zhouSuccess(
      res,
      zhouPage(zhouResult.list, zhouResult.total, zhouPageInfo.page, zhouPageInfo.size),
      '获取作品列表成功'
    );
  } catch (zhouErr) {
    console.error('[后台作品列表失败]', zhouErr);
    return zhouFail(res, 500, '获取作品列表失败');
  }
}

/**
 * POST /api/admin/works
 * 新增作品，作者默认取当前登录管理员
 */
async function zhouCreateAdminWork(req, res) {
  const zhouError = zhouValidateWork(req.body, true);

  if (zhouError) {
    console.error('[参数校验失败] POST /api/admin/works：' + zhouError);
    return zhouFail(res, 400, zhouError);
  }

  try {
    const zhouCategory = await zhouCategoryModel.zhouFindCategoryById(parseInt(req.body.category_id, 10));

    if (!zhouCategory) {
      console.error('[参数校验失败] POST /api/admin/works 分类不存在');
      return zhouFail(res, 400, '所属分类不存在');
    }

    const zhouData = zhouPickWorkFields(req.body);
    zhouData.author_id = req.zhouAuth.id;

    const zhouWorkId = await zhouWorkModel.zhouCreateWork(zhouData);
    const zhouWork = await zhouWorkModel.zhouFindWorkById(zhouWorkId);

    console.log('[后台新增作品] id=' + zhouWorkId + ' 标题=' + zhouData.title);

    return zhouSuccess(res, zhouWork, '新增作品成功');
  } catch (zhouErr) {
    console.error('[后台新增作品失败]', zhouErr);
    return zhouFail(res, 500, '新增作品失败');
  }
}

/**
 * PUT /api/admin/works/:id
 * 修改作品，只更新传入的字段
 */
async function zhouUpdateAdminWork(req, res) {
  const zhouWorkId = parseInt(req.params.id, 10);

  if (!zhouWorkId || zhouWorkId <= 0) {
    console.error('[参数校验失败] PUT /api/admin/works/' + req.params.id);
    return zhouFail(res, 400, '作品 id 不合法');
  }

  const zhouError = zhouValidateWork(req.body, false);

  if (zhouError) {
    console.error('[参数校验失败] PUT /api/admin/works/' + zhouWorkId + '：' + zhouError);
    return zhouFail(res, 400, zhouError);
  }

  try {
    const zhouExisting = await zhouWorkModel.zhouFindWorkById(zhouWorkId);

    if (!zhouExisting) {
      console.error('[作品不存在] PUT /api/admin/works/' + zhouWorkId);
      return zhouFail(res, 404, '作品不存在');
    }

    const zhouData = zhouPickWorkFields(req.body);

    if (zhouData.category_id !== undefined) {
      const zhouCategory = await zhouCategoryModel.zhouFindCategoryById(zhouData.category_id);
      if (!zhouCategory) {
        console.error('[参数校验失败] PUT /api/admin/works/' + zhouWorkId + ' 分类不存在');
        return zhouFail(res, 400, '所属分类不存在');
      }
    }

    if (Object.keys(zhouData).length === 0) {
      console.error('[参数校验失败] PUT /api/admin/works/' + zhouWorkId + ' 没有需要修改的字段');
      return zhouFail(res, 400, '没有需要修改的内容');
    }

    await zhouWorkModel.zhouUpdateWork(zhouWorkId, zhouData);
    const zhouWork = await zhouWorkModel.zhouFindWorkById(zhouWorkId);

    console.log('[后台修改作品] id=' + zhouWorkId + ' 字段=' + Object.keys(zhouData).join(','));

    return zhouSuccess(res, zhouWork, '修改作品成功');
  } catch (zhouErr) {
    console.error('[后台修改作品失败]', zhouErr);
    return zhouFail(res, 500, '修改作品失败');
  }
}

/**
 * DELETE /api/admin/works/:id
 * 删除作品，评论与收藏记录随外键级联删除
 */
async function zhouDeleteAdminWork(req, res) {
  const zhouWorkId = parseInt(req.params.id, 10);

  if (!zhouWorkId || zhouWorkId <= 0) {
    console.error('[参数校验失败] DELETE /api/admin/works/' + req.params.id);
    return zhouFail(res, 400, '作品 id 不合法');
  }

  try {
    const zhouExisting = await zhouWorkModel.zhouFindWorkById(zhouWorkId);

    if (!zhouExisting) {
      console.error('[作品不存在] DELETE /api/admin/works/' + zhouWorkId);
      return zhouFail(res, 404, '作品不存在');
    }

    await zhouWorkModel.zhouDeleteWork(zhouWorkId);

    console.log('[后台删除作品] id=' + zhouWorkId + ' 标题=' + zhouExisting.title);

    return zhouSuccess(res, { id: zhouWorkId }, '删除作品成功');
  } catch (zhouErr) {
    console.error('[后台删除作品失败]', zhouErr);
    return zhouFail(res, 500, '删除作品失败');
  }
}

module.exports = {
  zhouGetAdminWorks,
  zhouCreateAdminWork,
  zhouUpdateAdminWork,
  zhouDeleteAdminWork
};
