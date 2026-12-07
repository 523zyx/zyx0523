/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试控制器，接收前端提交的用户名与密码，验证能否连接 MySQL
 */

const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

/**
 * 将 mysql2 的错误码转换为便于阅读的中文提示
 * @param {Object} zhouErr mysql2 抛出的错误对象
 * @returns {string} 中文错误提示
 */
function zhouFormatDbError(zhouErr) {
  switch (zhouErr.code) {
    case 'ER_ACCESS_DENIED_ERROR':
      return '连接失败：用户名或密码错误，请重新输入';
    case 'ER_BAD_DB_ERROR':
      return '连接失败：数据库 ' + process.env.DB_NAME + ' 不存在';
    case 'ECONNREFUSED':
      return '连接失败：数据库服务未启动或拒绝连接（' + process.env.DB_HOST + '）';
    case 'ETIMEDOUT':
      return '连接失败：连接数据库超时，请检查网络或服务状态';
    case 'ENOTFOUND':
      return '连接失败：找不到数据库主机 ' + process.env.DB_HOST;
    case 'PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED':
      return '连接失败：MySQL 8 认证方式限制，请在连接配置中允许获取公钥';
    default:
      return '连接失败：' + zhouErr.message;
  }
}

/**
 * POST /api/database/connect
 * 请求体：{ "username": "root", "password": "******" }
 * 依据传入的账号密码测试数据库连接，成功返回服务器版本等信息
 */
async function zhouConnectDatabase(req, res) {
  const zhouUserName = (req.body.username || '').trim();
  const zhouPassword = req.body.password || '';

  if (!zhouUserName || !zhouPassword) {
    console.error('[参数校验失败] POST /api/database/connect 用户名或密码为空');
    return res.json({ code: 400, msg: '用户名和密码不能为空', data: null });
  }

  let zhouConn = null;

  try {
    zhouConn = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: zhouUserName,
      password: zhouPassword,
      database: process.env.DB_NAME,
      connectTimeout: 8000,
      // MySQL 8 默认 caching_sha2_password，本地非 TLS 连接需允许获取公钥，否则密码错误会返回认证方式异常
      allowPublicKeyRetrieval: true
    });

    const [zhouRows] = await zhouConn.query('SELECT VERSION() AS version, DATABASE() AS db_name');

    const zhouData = {
      user: zhouUserName,
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      database: zhouRows[0].db_name,
      version: zhouRows[0].version,
      time: new Date().toLocaleString('zh-CN', { hour12: false })
    };

    console.log('[数据库连接成功]', zhouUserName + '@' + process.env.DB_HOST + '/' + zhouData.database);
    res.json({ code: 0, msg: '数据库连接成功', data: zhouData });
  } catch (zhouErr) {
    console.error('[数据库连接失败]', zhouErr.code || '', zhouErr.message);
    res.json({ code: 500, msg: zhouFormatDbError(zhouErr), data: { code: zhouErr.code || 'UNKNOWN' } });
  } finally {
    if (zhouConn) {
      try {
        await zhouConn.end();
      } catch (zhouEndErr) {
        console.error('[关闭连接失败]', zhouEndErr.message);
      }
    }
  }
}

module.exports = { zhouConnectDatabase };
