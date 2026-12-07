/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库查询工具，统一封装连接池查询、单条查询与事务，保证连接被释放
 */

const { zhouPool } = require('../config/zhou_db');

/**
 * 执行查询并返回结果行
 * @param {string} zhouSql SQL 语句（使用 ? 占位符）
 * @param {Array} zhouParams 参数数组
 * @returns {Promise<Array>} 查询结果
 */
async function zhouQuery(zhouSql, zhouParams = []) {
  const [zhouRows] = await zhouPool.query(zhouSql, zhouParams);
  return zhouRows;
}

/**
 * 查询单条记录
 * @param {string} zhouSql SQL 语句
 * @param {Array} zhouParams 参数数组
 * @returns {Promise<Object|null>} 第一条记录，不存在返回 null
 */
async function zhouQueryOne(zhouSql, zhouParams = []) {
  const zhouRows = await zhouQuery(zhouSql, zhouParams);
  return zhouRows.length > 0 ? zhouRows[0] : null;
}

/**
 * 在事务中执行自定义操作，出现异常自动回滚
 * @param {Function} zhouHandler 接收 connection 的回调
 * @returns {Promise<*>} 回调返回值
 */
async function zhouTransaction(zhouHandler) {
  const zhouConn = await zhouPool.getConnection();
  try {
    await zhouConn.beginTransaction();
    const zhouResult = await zhouHandler(zhouConn);
    await zhouConn.commit();
    return zhouResult;
  } catch (zhouErr) {
    await zhouConn.rollback();
    throw zhouErr;
  } finally {
    zhouConn.release();
  }
}

module.exports = { zhouQuery, zhouQueryOne, zhouTransaction };
