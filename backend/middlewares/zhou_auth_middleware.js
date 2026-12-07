/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：鉴权中间件，统一从请求头 Authorization: Bearer <token> 解析 JWT
 */

const path = require('path');
const jwt = require('jsonwebtoken');
const { zhouFail } = require('../utils/zhou_response');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

/**
 * 从请求头读取 token
 * @param {Object} zhouReq Express 请求对象
 * @returns {string} token 字符串，不存在时返回空串
 */
function zhouGetToken(zhouReq) {
  const zhouHeader = zhouReq.headers.authorization || '';
  if (zhouHeader.indexOf('Bearer ') !== 0) {
    return '';
  }
  return zhouHeader.slice(7).trim();
}

/**
 * 登录校验：校验通过后把用户信息挂载到 req.zhouAuth
 * @param {Object} zhouReq Express 请求对象
 * @param {Object} zhouRes Express 响应对象
 * @param {Function} zhouNext 下一个中间件
 */
function zhouAuthRequired(zhouReq, zhouRes, zhouNext) {
  const zhouToken = zhouGetToken(zhouReq);

  if (!zhouToken) {
    console.error('[鉴权失败] 未携带 token：' + zhouReq.method + ' ' + zhouReq.originalUrl);
    return zhouFail(zhouRes.status(401), 401, '未登录，请先登录');
  }

  try {
    zhouReq.zhouAuth = jwt.verify(zhouToken, process.env.JWT_SECRET);
    return zhouNext();
  } catch (zhouErr) {
    console.error('[鉴权失败] token 无效：' + zhouErr.message);
    return zhouFail(zhouRes.status(401), 401, '登录状态已失效，请重新登录');
  }
}

/**
 * 可选登录校验：带有效 token 时挂载 req.zhouAuth，未带或无效时也放行（详情页判断是否已收藏）
 * @param {Object} zhouReq Express 请求对象
 * @param {Object} zhouRes Express 响应对象
 * @param {Function} zhouNext 下一个中间件
 */
function zhouOptionalAuth(zhouReq, zhouRes, zhouNext) {
  const zhouToken = zhouGetToken(zhouReq);

  if (!zhouToken) {
    return zhouNext();
  }

  try {
    zhouReq.zhouAuth = jwt.verify(zhouToken, process.env.JWT_SECRET);
  } catch (zhouErr) {
    console.error('[可选鉴权] token 无效，按未登录处理：' + zhouErr.message);
  }

  return zhouNext();
}

/**
 * 管理员校验：在登录校验基础上要求 role = admin
 * @param {Object} zhouReq Express 请求对象
 * @param {Object} zhouRes Express 响应对象
 * @param {Function} zhouNext 下一个中间件
 */
function zhouAdminRequired(zhouReq, zhouRes, zhouNext) {
  return zhouAuthRequired(zhouReq, zhouRes, function () {
    if (!zhouReq.zhouAuth || zhouReq.zhouAuth.role !== 'admin') {
      console.error('[鉴权失败] 非管理员访问：' + zhouReq.originalUrl);
      return zhouFail(zhouRes.status(403), 403, '无管理员权限');
    }
    return zhouNext();
  });
}

/**
 * 签发 token
 * @param {{id: number, username: string, role: string}} zhouUser 用户信息
 * @returns {string} JWT 字符串
 */
function zhouSignToken(zhouUser) {
  return jwt.sign(
    { id: zhouUser.id, username: zhouUser.username, role: zhouUser.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

module.exports = { zhouAuthRequired, zhouOptionalAuth, zhouAdminRequired, zhouSignToken, zhouGetToken };
