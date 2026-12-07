/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：作品控制器，负责列表、详情、搜索、相关推荐、收藏切换的参数校验与响应组装
 */

const { zhouSuccess, zhouFail, zhouPage, zhouParsePage } = require('../utils/zhou_response');
const zhouWorkModel = require('../models/zhou_work_model');

/**
 * GET /api/works/list?page=1&size=9&category=0
 * 分页查询已发布作品，category 传 0 或不传表示全部分类
 */
async function zhouGetWorkList(req, res) {
  try {
    const zhouPageInfo = zhouParsePage(req.query, 9);
    const zhouCategoryId = parseInt(req.query.category, 10) || 0;

    const zhouResult = await zhouWorkModel.zhouFindWorkList({
      categoryId: zhouCategoryId,
      offset: zhouPageInfo.offset,
      size: zhouPageInfo.size
    });

    console.log('[作品列表] 分类=' + zhouCategoryId + ' 第' + zhouPageInfo.page + '页 共' + zhouResult.total + '条');

    return zhouSuccess(
      res,
      zhouPage(zhouResult.list, zhouResult.total, zhouPageInfo.page, zhouPageInfo.size),
      '获取作品列表成功'
    );
  } catch (zhouErr) {
    console.error('[作品列表失败]', zhouErr);
    return zhouFail(res, 500, '获取作品列表失败');
  }
}

/**
 * GET /api/works/detail?id=3
 * 查询作品详情并累加浏览量，登录时额外返回该用户是否已收藏
 */
async function zhouGetWorkDetail(req, res) {
  const zhouId = parseInt(req.query.id, 10);

  if (!zhouId || zhouId <= 0) {
    console.error('[参数校验失败] GET /api/works/detail id=' + req.query.id);
    return zhouFail(res, 400, '作品 id 不合法');
  }

  try {
    const zhouWork = await zhouWorkModel.zhouFindWorkById(zhouId);

    if (!zhouWork || Number(zhouWork.status) !== 1) {
      console.error('[作品不存在] id=' + zhouId);
      return zhouFail(res, 404, '作品不存在或已下架');
    }

    await zhouWorkModel.zhouIncreaseWorkViews(zhouId);
    zhouWork.views = Number(zhouWork.views) + 1;
    zhouWork.liked = req.zhouAuth && req.zhouAuth.id
      ? await zhouWorkModel.zhouIsWorkLiked(zhouId, req.zhouAuth.id)
      : false;

    console.log('[作品详情] id=' + zhouId + ' 浏览量=' + zhouWork.views);

    return zhouSuccess(res, zhouWork, '获取作品详情成功');
  } catch (zhouErr) {
    console.error('[作品详情失败]', zhouErr);
    return zhouFail(res, 500, '获取作品详情失败');
  }
}

/**
 * GET /api/works/search?kw=网页&page=1&size=9
 * 按标题、摘要、技术栈、标签模糊搜索
 */
async function zhouSearchWorks(req, res) {
  const zhouKeyword = (req.query.kw || '').trim();

  if (!zhouKeyword) {
    console.error('[参数校验失败] GET /api/works/search 关键词为空');
    return zhouFail(res, 400, '搜索关键词不能为空');
  }

  try {
    const zhouPageInfo = zhouParsePage(req.query, 9);
    const zhouResult = await zhouWorkModel.zhouFindWorkList({
      keyword: zhouKeyword,
      offset: zhouPageInfo.offset,
      size: zhouPageInfo.size
    });

    console.log('[作品搜索] 关键词=' + zhouKeyword + ' 命中=' + zhouResult.total + '条');

    return zhouSuccess(
      res,
      Object.assign(
        { keyword: zhouKeyword },
        zhouPage(zhouResult.list, zhouResult.total, zhouPageInfo.page, zhouPageInfo.size)
      ),
      '搜索成功'
    );
  } catch (zhouErr) {
    console.error('[作品搜索失败]', zhouErr);
    return zhouFail(res, 500, '搜索失败');
  }
}

/**
 * GET /api/works/recommend?id=3
 * 优先推荐同分类作品，不足 4 条时用其他热门作品补齐
 */
async function zhouGetRecommendWorks(req, res) {
  const zhouId = parseInt(req.query.id, 10);

  if (!zhouId || zhouId <= 0) {
    console.error('[参数校验失败] GET /api/works/recommend id=' + req.query.id);
    return zhouFail(res, 400, '作品 id 不合法');
  }

  try {
    const zhouWork = await zhouWorkModel.zhouFindWorkById(zhouId);

    if (!zhouWork) {
      console.error('[作品不存在] 相关推荐 id=' + zhouId);
      return zhouFail(res, 404, '作品不存在');
    }

    const zhouList = await zhouWorkModel.zhouFindRecommendWorks(zhouId, zhouWork.category_id, 4);

    console.log('[相关推荐] 作品=' + zhouId + ' 推荐=' + zhouList.length + '条');

    return zhouSuccess(res, { list: zhouList }, '获取相关推荐成功');
  } catch (zhouErr) {
    console.error('[相关推荐失败]', zhouErr);
    return zhouFail(res, 500, '获取相关推荐失败');
  }
}

/**
 * POST /api/works/like
 * 请求体：{ "work_id": 3 }
 * 需要登录，切换当前用户对该作品的收藏状态
 */
async function zhouToggleWorkLike(req, res) {
  const zhouWorkId = parseInt(req.body.work_id, 10);

  if (!zhouWorkId || zhouWorkId <= 0) {
    console.error('[参数校验失败] POST /api/works/like work_id=' + req.body.work_id);
    return zhouFail(res, 400, '作品 id 不合法');
  }

  try {
    const zhouWork = await zhouWorkModel.zhouFindWorkById(zhouWorkId);

    if (!zhouWork || Number(zhouWork.status) !== 1) {
      console.error('[作品不存在] 收藏 work_id=' + zhouWorkId);
      return zhouFail(res, 404, '作品不存在或已下架');
    }

    const zhouResult = await zhouWorkModel.zhouToggleWorkLike(zhouWorkId, req.zhouAuth.id);

    console.log('[收藏切换] 用户=' + req.zhouAuth.id + ' 作品=' + zhouWorkId + ' 结果=' + zhouResult.liked);

    return zhouSuccess(res, zhouResult, zhouResult.liked ? '收藏成功' : '已取消收藏');
  } catch (zhouErr) {
    console.error('[收藏切换失败]', zhouErr);
    return zhouFail(res, 500, '收藏操作失败');
  }
}

module.exports = {
  zhouGetWorkList,
  zhouGetWorkDetail,
  zhouSearchWorks,
  zhouGetRecommendWorks,
  zhouToggleWorkLike
};
