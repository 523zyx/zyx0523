/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户数据模型，只负责 SQL（按用户名/主键查询、查重、创建、修改资料）
 */

const { zhouQuery, zhouQueryOne } = require('./zhou_db_helper');

// 对外输出的用户字段（不含密码）
const ZHOU_USER_PUBLIC_FIELDS = 'id, username, nickname, email, avatar, role, status, created_at';

/**
 * 按用户名查询用户（登录校验需要密码字段）
 * @param {string} zhouUsername 用户名
 * @returns {Promise<Object|null>} 用户信息
 */
async function zhouFindUserByUsername(zhouUsername) {
  return zhouQueryOne('SELECT * FROM zhou_users WHERE username = ?', [zhouUsername]);
}

/**
 * 按主键查询用户（不含密码）
 * @param {number} zhouId 用户 id
 * @returns {Promise<Object|null>} 用户信息
 */
async function zhouFindUserById(zhouId) {
  return zhouQueryOne(
    'SELECT ' + ZHOU_USER_PUBLIC_FIELDS + ' FROM zhou_users WHERE id = ?',
    [zhouId]
  );
}

/**
 * 按主键查询用户密码（修改资料时校验原密码使用）
 * @param {number} zhouId 用户 id
 * @returns {Promise<string|null>} bcrypt 密文
 */
async function zhouFindUserPasswordById(zhouId) {
  const zhouRow = await zhouQueryOne('SELECT password FROM zhou_users WHERE id = ?', [zhouId]);
  return zhouRow ? zhouRow.password : null;
}

/**
 * 判断用户名是否已被占用
 * @param {string} zhouUsername 用户名
 * @returns {Promise<boolean>} 已存在返回 true
 */
async function zhouUsernameExists(zhouUsername) {
  const zhouRow = await zhouQueryOne('SELECT id FROM zhou_users WHERE username = ?', [zhouUsername]);
  return !!zhouRow;
}

/**
 * 创建用户（注册默认普通用户；后台可指定角色与状态）
 * @param {{username: string, password: string, nickname: string, email?: string|null, role?: string, status?: number}} zhouData 用户数据（密码已加密）
 * @returns {Promise<number>} 新用户 id
 */
async function zhouCreateUser(zhouData) {
  const zhouResult = await zhouQuery(
    'INSERT INTO zhou_users (username, password, nickname, email, avatar, role, status)' +
    ' VALUES (?, ?, ?, ?, NULL, ?, ?)',
    [
      zhouData.username,
      zhouData.password,
      zhouData.nickname,
      zhouData.email || null,
      zhouData.role === 'admin' ? 'admin' : 'user',
      zhouData.status === undefined ? 1 : Number(zhouData.status)
    ]
  );
  return zhouResult.insertId;
}

/**
 * 修改用户资料（只更新传入的字段）
 * @param {number} zhouId 用户 id
 * @param {Object} zhouData 需要更新的字段
 * @returns {Promise<number>} 影响行数
 */
async function zhouUpdateUser(zhouId, zhouData) {
  const zhouFields = [];
  const zhouParams = [];

  ['nickname', 'email', 'avatar', 'password'].forEach(function (zhouField) {
    if (zhouData[zhouField] !== undefined && zhouData[zhouField] !== null) {
      zhouFields.push(zhouField + ' = ?');
      zhouParams.push(zhouData[zhouField]);
    }
  });

  if (zhouFields.length === 0) {
    return 0;
  }

  zhouParams.push(zhouId);
  const zhouResult = await zhouQuery(
    'UPDATE zhou_users SET ' + zhouFields.join(', ') + ' WHERE id = ?',
    zhouParams
  );
  return zhouResult.affectedRows;
}

/**
 * 后台分页查询用户（不返回密码，支持用户名/昵称关键词）
 * @param {{keyword?: string, offset?: number, size?: number}} zhouOptions 查询条件
 * @returns {Promise<{list: Array, total: number}>} 列表与总条数
 */
async function zhouFindUsersForAdmin(zhouOptions = {}) {
  const zhouKeyword = (zhouOptions.keyword || '').trim();
  const zhouOffset = Number(zhouOptions.offset) || 0;
  const zhouSize = Number(zhouOptions.size) || 10;

  const zhouWhere = [];
  const zhouParams = [];

  if (zhouKeyword) {
    zhouWhere.push('(username LIKE ? OR nickname LIKE ?)');
    zhouParams.push('%' + zhouKeyword + '%', '%' + zhouKeyword + '%');
  }

  const zhouWhereSql = zhouWhere.length > 0 ? ' WHERE ' + zhouWhere.join(' AND ') : '';

  const zhouTotalRow = await zhouQueryOne(
    'SELECT COUNT(*) AS total FROM zhou_users' + zhouWhereSql,
    zhouParams
  );

  const zhouList = await zhouQuery(
    'SELECT ' + ZHOU_USER_PUBLIC_FIELDS + ' FROM zhou_users' + zhouWhereSql +
    ' ORDER BY id ASC LIMIT ? OFFSET ?',
    zhouParams.concat([zhouSize, zhouOffset])
  );

  return { list: zhouList, total: Number(zhouTotalRow.total) };
}

/**
 * 后台修改用户（可改角色与状态）
 * @param {number} zhouId 用户 id
 * @param {Object} zhouData 需要更新的字段
 * @returns {Promise<number>} 影响行数
 */
async function zhouUpdateUserByAdmin(zhouId, zhouData) {
  const zhouFields = [];
  const zhouParams = [];

  ['nickname', 'email', 'avatar', 'role', 'status', 'password'].forEach(function (zhouField) {
    if (zhouData[zhouField] !== undefined && zhouData[zhouField] !== null) {
      zhouFields.push(zhouField + ' = ?');
      zhouParams.push(zhouData[zhouField]);
    }
  });

  if (zhouFields.length === 0) {
    return 0;
  }

  zhouParams.push(zhouId);
  const zhouResult = await zhouQuery(
    'UPDATE zhou_users SET ' + zhouFields.join(', ') + ' WHERE id = ?',
    zhouParams
  );
  return zhouResult.affectedRows;
}

/**
 * 后台删除用户
 * @param {number} zhouId 用户 id
 * @returns {Promise<number>} 影响行数
 */
async function zhouDeleteUser(zhouId) {
  const zhouResult = await zhouQuery('DELETE FROM zhou_users WHERE id = ?', [zhouId]);
  return zhouResult.affectedRows;
}

module.exports = {
  ZHOU_USER_PUBLIC_FIELDS,
  zhouFindUserByUsername,
  zhouFindUserById,
  zhouFindUserPasswordById,
  zhouUsernameExists,
  zhouCreateUser,
  zhouUpdateUser,
  zhouFindUsersForAdmin,
  zhouUpdateUserByAdmin,
  zhouDeleteUser
};
