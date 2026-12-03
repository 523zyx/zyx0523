/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：系统状态控制器，用于验证后端服务与数据库连接是否正常
 */

const { zhouTestConnection } = require('../config/zhou_db');

/**
 * GET /api/health
 * 返回服务运行状态与数据库连通状态
 */
async function zhouGetHealth(req, res) {
  const zhouDbOk = await zhouTestConnection();

  console.log('[接口调用] GET /api/health，数据库连接：' + (zhouDbOk ? '正常' : '异常'));

  res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      service: 'zhou-portfolio-backend',
      port: Number(process.env.PORT) || 9523,
      database: zhouDbOk ? 'connected' : 'disconnected',
      time: new Date().toLocaleString('zh-CN', { hour12: false })
    }
  });
}

module.exports = { zhouGetHealth };
