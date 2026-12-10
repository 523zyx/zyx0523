/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 说明：只读降级控制器，云端环境没有 MySQL 时用快照保证页面正常展示
 */

const { zhouSuccess, zhouFail, zhouPage, zhouParsePage } = require('../utils/zhou_response');
const { zhouData, zhouBuildWork, zhouSlicePage } = require('../models/zhou_offline_store');

// 已发布作品按发布时间倒序
function zhouPublishedWorks() {
  return zhouData.works
    .filter((zhouItem) => zhouItem.status === 1)
    .sort((zhouA, zhouB) => new Date(zhouB.created_at) - new Date(zhouA.created_at));
}

// 健康检查
function zhouOfflineHealth(req, res) {
  return zhouSuccess(res, {
    service: 'zhou-portfolio-offline',
    port: Number(process.env.PORT) || 9523,
    database: 'snapshot',
    works: zhouData.works.length,
    time: new Date().toLocaleString('zh-CN')
  }, '云端演示环境运行正常（只读快照模式）');
}

// 作品列表
function zhouOfflineWorkList(req, res) {
  const zhouPager = zhouParsePage(req.query, 9);
  const zhouPageNo = zhouPager.page;
  const zhouSize = zhouPager.size;
  const zhouCategoryId = Number(req.query.category) || 0;

  let zhouList = zhouPublishedWorks();
  if (zhouCategoryId > 0) {
    zhouList = zhouList.filter((zhouItem) => zhouItem.category_id === zhouCategoryId);
  }

  const zhouTotal = zhouList.length;
  const zhouPageList = zhouSlicePage(zhouList, zhouPageNo, zhouSize).map((zhouItem) => zhouBuildWork(zhouItem, false));

  return zhouSuccess(res, zhouPage(zhouPageList, zhouTotal, zhouPageNo, zhouSize), '获取作品列表成功');
}

// 作品详情
function zhouOfflineWorkDetail(req, res) {
  const zhouId = Number(req.query.id);
  if (!zhouId) {
    return zhouFail(res, 400, '作品 id 不合法');
  }

  const zhouWork = zhouData.works.find((zhouItem) => zhouItem.id === zhouId && zhouItem.status === 1);
  if (!zhouWork) {
    return zhouFail(res, 404, '作品不存在或已下架');
  }

  zhouWork.views += 1;

  return zhouSuccess(res, Object.assign(zhouBuildWork(zhouWork, true), { liked: false }), '获取作品详情成功');
}

// 作品搜索
function zhouOfflineWorkSearch(req, res) {
  const zhouKeyword = String(req.query.kw || '').trim();
  if (!zhouKeyword) {
    return zhouFail(res, 400, '搜索关键词不能为空');
  }

  const zhouPager = zhouParsePage(req.query, 9);
  const zhouPageNo = zhouPager.page;
  const zhouSize = zhouPager.size;
  const zhouLower = zhouKeyword.toLowerCase();
  const zhouMatched = zhouPublishedWorks().filter((zhouItem) => {
    const zhouText = [zhouItem.title, zhouItem.summary, zhouItem.tech_stack, zhouItem.tags].join(' ').toLowerCase();
    return zhouText.indexOf(zhouLower) !== -1;
  });

  const zhouPageList = zhouSlicePage(zhouMatched, zhouPageNo, zhouSize).map((zhouItem) => zhouBuildWork(zhouItem, false));

  return zhouSuccess(res, {
    keyword: zhouKeyword,
    list: zhouPageList,
    total: zhouMatched.length,
    page: zhouPageNo,
    size: zhouSize
  }, '搜索成功');
}

// 相关推荐
function zhouOfflineWorkRecommend(req, res) {
  const zhouId = Number(req.query.id);
  const zhouWork = zhouData.works.find((zhouItem) => zhouItem.id === zhouId);
  if (!zhouWork) {
    return zhouFail(res, 404, '作品不存在');
  }

  const zhouAll = zhouPublishedWorks().filter((zhouItem) => zhouItem.id !== zhouId);
  const zhouSame = zhouAll.filter((zhouItem) => zhouItem.category_id === zhouWork.category_id);
  const zhouHot = zhouAll
    .filter((zhouItem) => zhouItem.category_id !== zhouWork.category_id)
    .sort((zhouA, zhouB) => zhouB.views - zhouA.views);

  const zhouList = zhouSame.concat(zhouHot).slice(0, 4).map((zhouItem) => ({
    id: zhouItem.id,
    title: zhouItem.title,
    cover: zhouItem.cover,
    category_id: zhouItem.category_id,
    category_name: zhouBuildWork(zhouItem, false).category_name,
    views: zhouItem.views,
    likes: zhouItem.likes
  }));

  return zhouSuccess(res, { list: zhouList }, '获取相关推荐成功');
}

// 分类列表
function zhouOfflineCategoryList(req, res) {
  const zhouPublished = zhouPublishedWorks();
  const zhouList = zhouData.categories.map((zhouItem) => ({
    id: zhouItem.id,
    name: zhouItem.name,
    description: zhouItem.description,
    sort_order: zhouItem.sort_order,
    work_count: zhouPublished.filter((zhouWork) => zhouWork.category_id === zhouItem.id).length
  }));

  return zhouSuccess(res, { list: zhouList, total: zhouList.length }, '获取分类列表成功');
}

// 评论列表
function zhouOfflineCommentList(req, res) {
  const zhouWorkId = Number(req.query.work_id);
  if (!zhouWorkId) {
    return zhouFail(res, 400, '作品 id 不合法');
  }

  const zhouPager = zhouParsePage(req.query, 10);
  const zhouPageNo = zhouPager.page;
  const zhouSize = zhouPager.size;
  const zhouList = zhouData.comments
    .filter((zhouItem) => zhouItem.work_id === zhouWorkId)
    .sort((zhouA, zhouB) => new Date(zhouB.created_at) - new Date(zhouA.created_at));

  const zhouPageList = zhouSlicePage(zhouList, zhouPageNo, zhouSize).map((zhouItem) => {
    const zhouUser = zhouData.users.find((zhouRow) => zhouRow.id === zhouItem.user_id);
    return {
      id: zhouItem.id,
      work_id: zhouItem.work_id,
      user_id: zhouItem.user_id,
      content: zhouItem.content,
      created_at: zhouItem.created_at,
      nickname: zhouUser ? zhouUser.nickname : '访客',
      avatar: zhouUser ? zhouUser.avatar : null
    };
  });

  return zhouSuccess(res, zhouPage(zhouPageList, zhouList.length, zhouPageNo, zhouSize), '获取评论列表成功');
}

// 写操作统一提示
function zhouOfflineBlocked(req, res) {
  return zhouFail(res, 500, '当前为云端只读演示环境，该操作需要连接数据库，请在本地运行体验完整功能');
}

module.exports = {
  zhouOfflineHealth,
  zhouOfflineWorkList,
  zhouOfflineWorkDetail,
  zhouOfflineWorkSearch,
  zhouOfflineWorkRecommend,
  zhouOfflineCategoryList,
  zhouOfflineCommentList,
  zhouOfflineBlocked
};
