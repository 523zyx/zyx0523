/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：评论数据模型，只负责 SQL（按作品分页查询评论、新增评论）
 */

const { zhouQuery, zhouQueryOne } = require('./zhou_db_helper');

/**
 * 按作品分页查询正常状态的评论（含评论人昵称与头像）
 * @param {{workId: number, offset?: number, size?: number}} zhouOptions 查询条件
 * @returns {Promise<{list: Array, total: number}>} 评论列表与总条数
 */
async function zhouFindCommentsByWork(zhouOptions = {}) {
  const zhouWorkId = Number(zhouOptions.workId) || 0;
  const zhouOffset = Number(zhouOptions.offset) || 0;
  const zhouSize = Number(zhouOptions.size) || 10;

  const zhouTotalRow = await zhouQueryOne(
    'SELECT COUNT(*) AS total FROM zhou_comments WHERE work_id = ? AND status = 1',
    [zhouWorkId]
  );

  const zhouList = await zhouQuery(
    'SELECT cm.id, cm.work_id, cm.user_id, cm.content, cm.created_at,' +
    ' u.nickname, u.avatar' +
    ' FROM zhou_comments cm' +
    ' LEFT JOIN zhou_users u ON u.id = cm.user_id' +
    ' WHERE cm.work_id = ? AND cm.status = 1' +
    ' ORDER BY cm.created_at DESC, cm.id DESC LIMIT ? OFFSET ?',
    [zhouWorkId, zhouSize, zhouOffset]
  );

  return { list: zhouList, total: Number(zhouTotalRow.total) };
}

/**
 * 新增一条评论
 * @param {{workId: number, userId: number, content: string}} zhouData 评论数据
 * @returns {Promise<number>} 新评论 id
 */
async function zhouCreateComment(zhouData) {
  const zhouResult = await zhouQuery(
    'INSERT INTO zhou_comments (work_id, user_id, content, status) VALUES (?, ?, ?, 1)',
    [zhouData.workId, zhouData.userId, zhouData.content]
  );
  return zhouResult.insertId;
}

/**
 * 按主键查询单条评论（含评论人昵称，便于新增评论后直接返回）
 * @param {number} zhouId 评论 id
 * @returns {Promise<Object|null>} 评论信息
 */
async function zhouFindCommentById(zhouId) {
  return zhouQueryOne(
    'SELECT cm.id, cm.work_id, cm.user_id, cm.content, cm.created_at,' +
    ' u.nickname, u.avatar' +
    ' FROM zhou_comments cm' +
    ' LEFT JOIN zhou_users u ON u.id = cm.user_id' +
    ' WHERE cm.id = ?',
    [zhouId]
  );
}

module.exports = { zhouFindCommentsByWork, zhouCreateComment, zhouFindCommentById };
