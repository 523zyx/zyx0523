/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：评论控制器，负责按作品查询评论与发表评论
 */

const { zhouSuccess, zhouFail, zhouPage, zhouParsePage } = require('../utils/zhou_response');
const zhouCommentModel = require('../models/zhou_comment_model');
const zhouWorkModel = require('../models/zhou_work_model');

/**
 * GET /api/comments/list?work_id=3&page=1&size=10
 * 按作品分页查询正常状态的评论
 */
async function zhouGetCommentList(req, res) {
  const zhouWorkId = parseInt(req.query.work_id, 10);

  if (!zhouWorkId || zhouWorkId <= 0) {
    console.error('[参数校验失败] GET /api/comments/list work_id=' + req.query.work_id);
    return zhouFail(res, 400, '作品 id 不合法');
  }

  try {
    const zhouPageInfo = zhouParsePage(req.query, 10);
    const zhouResult = await zhouCommentModel.zhouFindCommentsByWork({
      workId: zhouWorkId,
      offset: zhouPageInfo.offset,
      size: zhouPageInfo.size
    });

    console.log('[评论列表] 作品=' + zhouWorkId + ' 共' + zhouResult.total + '条');

    return zhouSuccess(
      res,
      zhouPage(zhouResult.list, zhouResult.total, zhouPageInfo.page, zhouPageInfo.size),
      '获取评论列表成功'
    );
  } catch (zhouErr) {
    console.error('[评论列表失败]', zhouErr);
    return zhouFail(res, 500, '获取评论列表失败');
  }
}

/**
 * POST /api/comments/add
 * 请求体：{ "work_id": 3, "content": "评论内容" }
 * 需要登录，评论内容 1-500 字
 */
async function zhouAddComment(req, res) {
  const zhouWorkId = parseInt(req.body.work_id, 10);
  const zhouContent = (req.body.content || '').trim();

  if (!zhouWorkId || zhouWorkId <= 0) {
    console.error('[参数校验失败] POST /api/comments/add work_id=' + req.body.work_id);
    return zhouFail(res, 400, '作品 id 不合法');
  }

  if (!zhouContent) {
    console.error('[参数校验失败] POST /api/comments/add 评论内容为空');
    return zhouFail(res, 400, '评论内容不能为空');
  }

  if (zhouContent.length > 500) {
    console.error('[参数校验失败] POST /api/comments/add 评论过长');
    return zhouFail(res, 400, '评论内容不能超过 500 字');
  }

  try {
    const zhouWork = await zhouWorkModel.zhouFindWorkById(zhouWorkId);

    if (!zhouWork || Number(zhouWork.status) !== 1) {
      console.error('[作品不存在] 发表评论 work_id=' + zhouWorkId);
      return zhouFail(res, 404, '作品不存在或已下架');
    }

    const zhouCommentId = await zhouCommentModel.zhouCreateComment({
      workId: zhouWorkId,
      userId: req.zhouAuth.id,
      content: zhouContent
    });

    const zhouComment = await zhouCommentModel.zhouFindCommentById(zhouCommentId);

    console.log('[发表评论] 用户=' + req.zhouAuth.id + ' 作品=' + zhouWorkId + ' 评论=' + zhouCommentId);

    return zhouSuccess(res, zhouComment, '评论发表成功');
  } catch (zhouErr) {
    console.error('[发表评论失败]', zhouErr);
    return zhouFail(res, 500, '评论发表失败');
  }
}

module.exports = { zhouGetCommentList, zhouAddComment };
