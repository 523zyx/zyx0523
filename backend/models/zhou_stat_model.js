/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：统计模型，只负责 SQL（总数、各分类作品数、近 7 天新增作品、热门作品）
 */

const { zhouQuery, zhouQueryOne } = require('./zhou_db_helper');

/**
 * 查询站点总览数据（用户、作品、分类、评论、收藏、总浏览量）
 * @returns {Promise<Object>} 各项总数
 */
async function zhouFindTotals() {
  const zhouRow = await zhouQueryOne(
    'SELECT' +
    ' (SELECT COUNT(*) FROM zhou_users) AS users,' +
    ' (SELECT COUNT(*) FROM zhou_works) AS works,' +
    ' (SELECT COUNT(*) FROM zhou_categories) AS categories,' +
    ' (SELECT COUNT(*) FROM zhou_comments) AS comments,' +
    ' (SELECT COUNT(*) FROM zhou_likes) AS likes,' +
    ' (SELECT IFNULL(SUM(views), 0) FROM zhou_works) AS views'
  );

  return {
    users: Number(zhouRow.users),
    works: Number(zhouRow.works),
    categories: Number(zhouRow.categories),
    comments: Number(zhouRow.comments),
    likes: Number(zhouRow.likes),
    views: Number(zhouRow.views)
  };
}

/**
 * 各分类作品数量（用于仪表盘柱状图/饼图）
 * @returns {Promise<Array>} 分类统计列表
 */
async function zhouFindCategoryStats() {
  return zhouQuery(
    'SELECT c.id, c.name, COUNT(w.id) AS count' +
    ' FROM zhou_categories c' +
    ' LEFT JOIN zhou_works w ON w.category_id = c.id' +
    ' GROUP BY c.id, c.name' +
    ' ORDER BY c.sort_order ASC, c.id ASC'
  );
}

/**
 * 查询指定日期之后的每日新增作品数
 * @param {string} zhouStartDate 起始日期（yyyy-mm-dd）
 * @returns {Promise<Array>} 每天一条 { date, count }
 */
async function zhouFindDailyNewWorks(zhouStartDate) {
  return zhouQuery(
    "SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS date, COUNT(*) AS count" +
    ' FROM zhou_works WHERE DATE(created_at) >= ? GROUP BY date ORDER BY date ASC',
    [zhouStartDate]
  );
}

/**
 * 查询浏览量最高的作品（仪表盘榜单）
 * @param {number} zhouLimit 条数
 * @returns {Promise<Array>} 作品列表
 */
async function zhouFindTopWorks(zhouLimit = 5) {
  return zhouQuery(
    'SELECT id, title, views, likes FROM zhou_works ORDER BY views DESC, id ASC LIMIT ?',
    [zhouLimit]
  );
}

module.exports = { zhouFindTotals, zhouFindCategoryStats, zhouFindDailyNewWorks, zhouFindTopWorks };
