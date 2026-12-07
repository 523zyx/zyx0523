/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台用户管理控制器，负责用户分页查询、新增、修改、删除（均不返回密码）
 */

const bcrypt = require('bcryptjs');
const { zhouSuccess, zhouFail, zhouPage, zhouParsePage } = require('../utils/zhou_response');
const zhouUserModel = require('../models/zhou_user_model');

const ZHOU_USERNAME_REG = /^[A-Za-z0-9_]{4,16}$/;
const ZHOU_EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * GET /api/admin/users?page=1&size=10&kw=
 * 分页查询用户，支持用户名/昵称关键词
 */
async function zhouGetAdminUsers(req, res) {
  try {
    const zhouPageInfo = zhouParsePage(req.query, 10);
    const zhouResult = await zhouUserModel.zhouFindUsersForAdmin({
      keyword: req.query.kw || '',
      offset: zhouPageInfo.offset,
      size: zhouPageInfo.size
    });

    console.log('[后台用户列表] 第' + zhouPageInfo.page + '页 共' + zhouResult.total + '条');

    return zhouSuccess(
      res,
      zhouPage(zhouResult.list, zhouResult.total, zhouPageInfo.page, zhouPageInfo.size),
      '获取用户列表成功'
    );
  } catch (zhouErr) {
    console.error('[后台用户列表失败]', zhouErr);
    return zhouFail(res, 500, '获取用户列表失败');
  }
}

/**
 * POST /api/admin/users
 * 新增用户，可指定角色与状态，密码使用 bcrypt 加密
 */
async function zhouCreateAdminUser(req, res) {
  const zhouUsername = (req.body.username || '').trim();
  const zhouPassword = req.body.password || '';
  const zhouNickname = (req.body.nickname || '').trim() || zhouUsername;
  const zhouEmail = (req.body.email || '').trim();
  const zhouRole = req.body.role === 'admin' ? 'admin' : 'user';
  const zhouStatus = req.body.status === undefined ? 1 : Number(req.body.status);

  if (!ZHOU_USERNAME_REG.test(zhouUsername)) {
    console.error('[参数校验失败] POST /api/admin/users 用户名格式错误：' + zhouUsername);
    return zhouFail(res, 400, '用户名需为 4-16 位字母、数字或下划线');
  }

  if (zhouPassword.length < 6 || zhouPassword.length > 32) {
    console.error('[参数校验失败] POST /api/admin/users 密码长度错误');
    return zhouFail(res, 400, '密码长度需为 6-32 位');
  }

  if (zhouNickname.length > 32) {
    return zhouFail(res, 400, '昵称不能超过 32 个字符');
  }

  if (zhouEmail && !ZHOU_EMAIL_REG.test(zhouEmail)) {
    return zhouFail(res, 400, '邮箱格式不正确');
  }

  if ([0, 1].indexOf(zhouStatus) === -1) {
    return zhouFail(res, 400, '状态只能是 0（禁用）或 1（正常）');
  }

  try {
    const zhouExists = await zhouUserModel.zhouUsernameExists(zhouUsername);

    if (zhouExists) {
      console.error('[后台新增用户失败] 用户名已存在：' + zhouUsername);
      return zhouFail(res, 400, '用户名已存在，请更换');
    }

    const zhouUserId = await zhouUserModel.zhouCreateUser({
      username: zhouUsername,
      password: await bcrypt.hash(zhouPassword, 10),
      nickname: zhouNickname,
      email: zhouEmail,
      role: zhouRole,
      status: zhouStatus
    });

    const zhouUser = await zhouUserModel.zhouFindUserById(zhouUserId);

    console.log('[后台新增用户] id=' + zhouUserId + ' 用户名=' + zhouUsername + ' 角色=' + zhouRole);

    return zhouSuccess(res, zhouUser, '新增用户成功');
  } catch (zhouErr) {
    if (zhouErr && zhouErr.code === 'ER_DUP_ENTRY') {
      return zhouFail(res, 400, '用户名已存在，请更换');
    }
    console.error('[后台新增用户失败]', zhouErr);
    return zhouFail(res, 500, '新增用户失败');
  }
}

/**
 * PUT /api/admin/users/:id
 * 修改用户资料，可调整角色、状态与密码；不允许把当前登录账号降级或禁用
 */
async function zhouUpdateAdminUser(req, res) {
  const zhouUserId = parseInt(req.params.id, 10);

  if (!zhouUserId || zhouUserId <= 0) {
    console.error('[参数校验失败] PUT /api/admin/users/' + req.params.id);
    return zhouFail(res, 400, '用户 id 不合法');
  }

  const zhouData = {};

  if (req.body.nickname !== undefined) {
    const zhouNickname = String(req.body.nickname).trim();
    if (!zhouNickname) {
      return zhouFail(res, 400, '昵称不能为空');
    }
    if (zhouNickname.length > 32) {
      return zhouFail(res, 400, '昵称不能超过 32 个字符');
    }
    zhouData.nickname = zhouNickname;
  }

  if (req.body.email !== undefined) {
    const zhouEmail = String(req.body.email).trim();
    if (zhouEmail && !ZHOU_EMAIL_REG.test(zhouEmail)) {
      return zhouFail(res, 400, '邮箱格式不正确');
    }
    zhouData.email = zhouEmail;
  }

  if (req.body.avatar !== undefined) {
    zhouData.avatar = String(req.body.avatar).trim() || null;
  }

  if (req.body.role !== undefined) {
    if (['user', 'admin'].indexOf(req.body.role) === -1) {
      return zhouFail(res, 400, '角色只能是 user 或 admin');
    }
    if (zhouUserId === req.zhouAuth.id && req.body.role !== 'admin') {
      console.error('[后台修改用户失败] 尝试降级当前登录账号');
      return zhouFail(res, 400, '不能修改当前登录账号的角色');
    }
    zhouData.role = req.body.role;
  }

  if (req.body.status !== undefined) {
    const zhouStatus = Number(req.body.status);
    if ([0, 1].indexOf(zhouStatus) === -1) {
      return zhouFail(res, 400, '状态只能是 0（禁用）或 1（正常）');
    }
    if (zhouUserId === req.zhouAuth.id && zhouStatus === 0) {
      console.error('[后台修改用户失败] 尝试禁用当前登录账号');
      return zhouFail(res, 400, '不能禁用当前登录账号');
    }
    zhouData.status = zhouStatus;
  }

  if (req.body.password !== undefined && req.body.password !== '') {
    const zhouPassword = String(req.body.password);
    if (zhouPassword.length < 6 || zhouPassword.length > 32) {
      return zhouFail(res, 400, '密码长度需为 6-32 位');
    }
    zhouData.password = await bcrypt.hash(zhouPassword, 10);
  }

  if (Object.keys(zhouData).length === 0) {
    console.error('[参数校验失败] PUT /api/admin/users/' + zhouUserId + ' 无字段');
    return zhouFail(res, 400, '没有需要修改的内容');
  }

  try {
    const zhouExisting = await zhouUserModel.zhouFindUserById(zhouUserId);

    if (!zhouExisting) {
      console.error('[用户不存在] PUT /api/admin/users/' + zhouUserId);
      return zhouFail(res, 404, '用户不存在');
    }

    await zhouUserModel.zhouUpdateUserByAdmin(zhouUserId, zhouData);
    const zhouUser = await zhouUserModel.zhouFindUserById(zhouUserId);

    console.log('[后台修改用户] id=' + zhouUserId + ' 字段=' + Object.keys(zhouData).join(','));

    return zhouSuccess(res, zhouUser, '修改用户成功');
  } catch (zhouErr) {
    console.error('[后台修改用户失败]', zhouErr);
    return zhouFail(res, 500, '修改用户失败');
  }
}

/**
 * DELETE /api/admin/users/:id
 * 删除用户，已发布作品的作者与当前登录账号不允许删除
 */
async function zhouDeleteAdminUser(req, res) {
  const zhouUserId = parseInt(req.params.id, 10);

  if (!zhouUserId || zhouUserId <= 0) {
    console.error('[参数校验失败] DELETE /api/admin/users/' + req.params.id);
    return zhouFail(res, 400, '用户 id 不合法');
  }

  if (zhouUserId === req.zhouAuth.id) {
    console.error('[后台删除用户失败] 尝试删除当前登录账号');
    return zhouFail(res, 400, '不能删除当前登录账号');
  }

  try {
    const zhouExisting = await zhouUserModel.zhouFindUserById(zhouUserId);

    if (!zhouExisting) {
      console.error('[用户不存在] DELETE /api/admin/users/' + zhouUserId);
      return zhouFail(res, 404, '用户不存在');
    }

    await zhouUserModel.zhouDeleteUser(zhouUserId);

    console.log('[后台删除用户] id=' + zhouUserId + ' 用户名=' + zhouExisting.username);

    return zhouSuccess(res, { id: zhouUserId }, '删除用户成功');
  } catch (zhouErr) {
    if (zhouErr && zhouErr.code === 'ER_ROW_IS_REFERENCED_2') {
      console.error('[后台删除用户失败] 存在关联数据：id=' + zhouUserId);
      return zhouFail(res, 400, '该用户已发布作品或发表评论，无法删除');
    }
    console.error('[后台删除用户失败]', zhouErr);
    return zhouFail(res, 500, '删除用户失败');
  }
}

module.exports = {
  zhouGetAdminUsers,
  zhouCreateAdminUser,
  zhouUpdateAdminUser,
  zhouDeleteAdminUser
};
