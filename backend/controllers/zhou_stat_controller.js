/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：仪表盘统计控制器，返回总数、各分类作品数、近 7 天新增与热门作品
 */

const { zhouSuccess, zhouFail } = require('../utils/zhou_response');
const zhouStatModel = require('../models/zhou_stat_model');

/**
 * 格式化为 yyyy-mm-dd
 * @param {Date} zhouDate 日期对象
 * @returns {string} 日期字符串
 */
function zhouFormatDate(zhouDate) {
  const zhouYear = zhouDate.getFullYear();
  const zhouMonth = String(zhouDate.getMonth() + 1).padStart(2, '0');
  const zhouDay = String(zhouDate.getDate()).padStart(2, '0');
  return zhouYear + '-' + zhouMonth + '-' + zhouDay;
}

/**
 * GET /api/admin/stat/overview
 * 仪表盘数据：总计、分类分布、近 7 天新增（缺失日期补 0）、浏览量前 5 作品
 */
async function zhouGetStatOverview(req, res) {
  try {
    const zhouToday = new Date();
    const zhouDays = [];

    for (let zhouIndex = 6; zhouIndex >= 0; zhouIndex -= 1) {
      const zhouDay = new Date(zhouToday.getFullYear(), zhouToday.getMonth(), zhouToday.getDate() - zhouIndex);
      zhouDays.push(zhouFormatDate(zhouDay));
    }

    const zhouTotals = await zhouStatModel.zhouFindTotals();
    const zhouCategoryStats = await zhouStatModel.zhouFindCategoryStats();
    const zhouDailyRows = await zhouStatModel.zhouFindDailyNewWorks(zhouDays[0]);
    const zhouTopWorks = await zhouStatModel.zhouFindTopWorks(5);

    const zhouDailyMap = {};
    zhouDailyRows.forEach(function (zhouRow) {
      zhouDailyMap[zhouRow.date] = Number(zhouRow.count);
    });

    const zhouRecentStats = zhouDays.map(function (zhouDate) {
      return { date: zhouDate, count: zhouDailyMap[zhouDate] || 0 };
    });

    console.log('[仪表盘统计] 作品=' + zhouTotals.works + ' 用户=' + zhouTotals.users + ' 分类=' + zhouCategoryStats.length);

    return zhouSuccess(
      res,
      {
        totals: zhouTotals,
        category_stats: zhouCategoryStats.map(function (zhouItem) {
          return { id: zhouItem.id, name: zhouItem.name, count: Number(zhouItem.count) };
        }),
        recent_stats: zhouRecentStats,
        top_works: zhouTopWorks
      },
      '获取统计数据成功'
    );
  } catch (zhouErr) {
    console.error('[仪表盘统计失败]', zhouErr);
    return zhouFail(res, 500, '获取统计数据失败');
  }
}

module.exports = { zhouGetStatOverview };
