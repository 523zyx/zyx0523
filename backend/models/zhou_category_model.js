/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：作品分类数据模型，只负责 SQL（分类列表并统计各分类已发布作品数）
 */

const { zhouQuery } = require('./zhou_db_helper');

/**
 * 查询全部分类，附带该分类下已发布作品数量
 * @returns {Promise<Array>} 分类列表
 */
async function zhouFindCategories() {
  return zhouQuery(
    'SELECT c.id, c.name, c.description, c.sort_order, c.created_at,' +
    ' COUNT(w.id) AS work_count' +
    ' FROM zhou_categories c' +
    ' LEFT JOIN zhou_works w ON w.category_id = c.id AND w.status = 1' +
    ' GROUP BY c.id, c.name, c.description, c.sort_order, c.created_at' +
    ' ORDER BY c.sort_order ASC, c.id ASC'
  );
}

module.exports = { zhouFindCategories };
