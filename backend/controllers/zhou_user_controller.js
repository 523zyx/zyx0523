/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户控制器，负责登录（含图形验证码）、注册、用户名查重、当前用户资料查询与修改
 */

const bcrypt = require('bcryptjs');
const { zhouSuccess, zhouFail } = require('../utils/zhou_response');
const { zhouSignToken } = require('../middlewares/zhou_auth_middleware');
const { zhouVerifyCaptcha } = require('../utils/zhou_captcha');
const zhouUserModel = require('../models/zhou_user_model');
const zhouWorkModel = require('../models/zhou_work_model');

const ZHOU_USERNAME_REG = /^[A-Za-z0-9_]{4,16}$/;
const ZHOU_EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * 去除密码等敏感字段后的用户信息
 * @param {Object} zhouUser 数据库用户记录
 * @returns {Object} 可对外输出的用户信息
 */
function zhouFormatUser(zhouUser) {
  return {
    id: zhouUser.id,
    username: zhouUser.username,
    nickname: zhouUser.nickname,
    email: zhouUser.email,
    avatar: zhouUser.avatar,
    role: zhouUser.role,
    status: zhouUser.status,
    created_at: zhouUser.created_at
  };
}

/**
 * POST /api/user/login
 * 请求体：{ "username": "zhouyuxin", "password": "admin123", "captcha_key": "xx", "captcha_code": "AB3D" }
 * 先校验图形验证码，再校验账号密码，成功后签发 JWT
 */
async function zhouLogin(req, res) {
  const zhouUsername = (req.body.username || '').trim();
  const zhouPassword = req.body.password || '';
  const zhouCaptchaKey = req.body.captcha_key || '';
  const zhouCaptchaCode = req.body.captcha_code || '';

  if (!zhouUsername || !zhouPassword) {
    console.error('[参数校验失败] POST /api/user/login 用户名或密码为空');
    return zhouFail(res, 400, '用户名和密码不能为空');
  }

  if (!zhouVerifyCaptcha(zhouCaptchaKey, zhouCaptchaCode)) {
    console.error('[验证码校验失败] 用户名=' + zhouUsername);
    return zhouFail(res, 400, '验证码错误或已过期，请重新获取');
  }

  try {
    const zhouUser = await zhouUserModel.zhouFindUserByUsername(zhouUsername);

    if (!zhouUser) {
      console.error('[登录失败] 用户不存在：' + zhouUsername);
      return zhouFail(res, 401, '用户名或密码错误');
    }

    const zhouMatched = await bcrypt.compare(zhouPassword, zhouUser.password);

    if (!zhouMatched) {
      console.error('[登录失败] 密码错误：' + zhouUsername);
      return zhouFail(res, 401, '用户名或密码错误');
    }

    if (Number(zhouUser.status) !== 1) {
      console.error('[登录失败] 账号已禁用：' + zhouUsername);
      return zhouFail(res, 403, '账号已被禁用，请联系管理员');
    }

    const zhouToken = zhouSignToken(zhouUser);

    console.log('[登录成功] 用户=' + zhouUsername + ' 角色=' + zhouUser.role);

    return zhouSuccess(res, { token: zhouToken, user: zhouFormatUser(zhouUser) }, '登录成功');
  } catch (zhouErr) {
    console.error('[登录失败]', zhouErr);
    return zhouFail(res, 500, '登录失败，请稍后重试');
  }
}

/**
 * POST /api/user/register
 * 请求体：{ "username": "newuser", "password": "123456", "confirm_password": "123456", "nickname": "新同学", "email": "a@b.com" }
 * 校验格式与用户名唯一性，密码使用 bcrypt 加密后入库
 */
async function zhouRegister(req, res) {
  const zhouUsername = (req.body.username || '').trim();
  const zhouPassword = req.body.password || '';
  const zhouConfirmPassword = req.body.confirm_password;
  const zhouNickname = (req.body.nickname || '').trim() || zhouUsername;
  const zhouEmail = (req.body.email || '').trim();

  if (!ZHOU_USERNAME_REG.test(zhouUsername)) {
    console.error('[参数校验失败] POST /api/user/register 用户名格式错误：' + zhouUsername);
    return zhouFail(res, 400, '用户名需为 4-16 位字母、数字或下划线');
  }

  if (zhouPassword.length < 6 || zhouPassword.length > 32) {
    console.error('[参数校验失败] POST /api/user/register 密码长度错误');
    return zhouFail(res, 400, '密码长度需为 6-32 位');
  }

  if (zhouConfirmPassword !== undefined && zhouPassword !== zhouConfirmPassword) {
    console.error('[参数校验失败] POST /api/user/register 两次密码不一致');
    return zhouFail(res, 400, '两次输入的密码不一致');
  }

  if (zhouNickname.length > 32) {
    console.error('[参数校验失败] POST /api/user/register 昵称过长');
    return zhouFail(res, 400, '昵称不能超过 32 个字符');
  }

  if (zhouEmail && !ZHOU_EMAIL_REG.test(zhouEmail)) {
    console.error('[参数校验失败] POST /api/user/register 邮箱格式错误：' + zhouEmail);
    return zhouFail(res, 400, '邮箱格式不正确');
  }

  try {
    const zhouExists = await zhouUserModel.zhouUsernameExists(zhouUsername);

    if (zhouExists) {
      console.error('[注册失败] 用户名已存在：' + zhouUsername);
      return zhouFail(res, 400, '用户名已存在，请更换');
    }

    const zhouHash = await bcrypt.hash(zhouPassword, 10);

    const zhouUserId = await zhouUserModel.zhouCreateUser({
      username: zhouUsername,
      password: zhouHash,
      nickname: zhouNickname,
      email: zhouEmail
    });

    const zhouUser = await zhouUserModel.zhouFindUserById(zhouUserId);

    console.log('[注册成功] 用户=' + zhouUsername + ' id=' + zhouUserId);

    return zhouSuccess(res, { user: zhouUser }, '注册成功，请登录');
  } catch (zhouErr) {
    if (zhouErr && zhouErr.code === 'ER_DUP_ENTRY') {
      console.error('[注册失败] 用户名重复写入：' + zhouUsername);
      return zhouFail(res, 400, '用户名已存在，请更换');
    }
    console.error('[注册失败]', zhouErr);
    return zhouFail(res, 500, '注册失败，请稍后重试');
  }
}

/**
 * GET /api/user/check?username=zhouyuxin
 * 注册页用户名输入框失焦时异步查重
 */
async function zhouCheckUsername(req, res) {
  const zhouUsername = (req.query.username || '').trim();

  if (!zhouUsername) {
    console.error('[参数校验失败] GET /api/user/check 用户名为空');
    return zhouFail(res, 400, '用户名不能为空');
  }

  try {
    const zhouExists = await zhouUserModel.zhouUsernameExists(zhouUsername);

    console.log('[用户名查重] ' + zhouUsername + ' 已存在=' + zhouExists);

    return zhouSuccess(res, { username: zhouUsername, exists: zhouExists }, zhouExists ? '用户名已存在' : '用户名可用');
  } catch (zhouErr) {
    console.error('[用户名查重失败]', zhouErr);
    return zhouFail(res, 500, '用户名查重失败');
  }
}

/**
 * GET /api/user/profile
 * 需要登录，返回当前用户资料、收藏数量与收藏作品列表
 */
async function zhouGetProfile(req, res) {
  try {
    const zhouUser = await zhouUserModel.zhouFindUserById(req.zhouAuth.id);

    if (!zhouUser) {
      console.error('[用户不存在] id=' + req.zhouAuth.id);
      return zhouFail(res, 404, '用户不存在');
    }

    const zhouLikes = await zhouWorkModel.zhouFindLikedWorks(zhouUser.id, 20);

    console.log('[当前用户] id=' + zhouUser.id + ' 收藏=' + zhouLikes.length + '条');

    return zhouSuccess(
      res,
      { user: zhouUser, like_count: zhouLikes.length, likes: zhouLikes },
      '获取用户资料成功'
    );
  } catch (zhouErr) {
    console.error('[获取用户资料失败]', zhouErr);
    return zhouFail(res, 500, '获取用户资料失败');
  }
}

/**
 * PUT /api/user/profile
 * 请求体：{ "nickname": "新昵称", "email": "a@b.com", "avatar": "images/xx.svg", "old_password": "旧密码", "new_password": "新密码" }
 * 需要登录，修改密码时校验原密码
 */
async function zhouUpdateProfile(req, res) {
  const zhouUpdateData = {};
  const zhouNickname = (req.body.nickname || '').trim();
  const zhouEmail = (req.body.email || '').trim();
  const zhouAvatar = (req.body.avatar || '').trim();
  const zhouOldPassword = req.body.old_password || '';
  const zhouNewPassword = req.body.new_password || '';

  if (zhouNickname) {
    if (zhouNickname.length > 32) {
      return zhouFail(res, 400, '昵称不能超过 32 个字符');
    }
    zhouUpdateData.nickname = zhouNickname;
  }

  if (zhouEmail) {
    if (!ZHOU_EMAIL_REG.test(zhouEmail)) {
      return zhouFail(res, 400, '邮箱格式不正确');
    }
    zhouUpdateData.email = zhouEmail;
  }

  if (zhouAvatar) {
    if (zhouAvatar.length > 255) {
      return zhouFail(res, 400, '头像路径过长');
    }
    zhouUpdateData.avatar = zhouAvatar;
  }

  if (zhouNewPassword) {
    if (zhouNewPassword.length < 6 || zhouNewPassword.length > 32) {
      return zhouFail(res, 400, '新密码长度需为 6-32 位');
    }
    if (!zhouOldPassword) {
      return zhouFail(res, 400, '修改密码时需填写原密码');
    }
  }

  try {
    if (zhouNewPassword) {
      const zhouStoredPassword = await zhouUserModel.zhouFindUserPasswordById(req.zhouAuth.id);
      const zhouMatched = zhouStoredPassword
        ? await bcrypt.compare(zhouOldPassword, zhouStoredPassword)
        : false;

      if (!zhouMatched) {
        console.error('[修改资料失败] 原密码错误：id=' + req.zhouAuth.id);
        return zhouFail(res, 400, '原密码错误');
      }

      zhouUpdateData.password = await bcrypt.hash(zhouNewPassword, 10);
    }

    if (Object.keys(zhouUpdateData).length === 0) {
      console.error('[参数校验失败] PUT /api/user/profile 没有需要修改的字段');
      return zhouFail(res, 400, '没有需要修改的内容');
    }

    await zhouUserModel.zhouUpdateUser(req.zhouAuth.id, zhouUpdateData);

    const zhouUser = await zhouUserModel.zhouFindUserById(req.zhouAuth.id);

    console.log('[修改资料成功] id=' + req.zhouAuth.id + ' 字段=' + Object.keys(zhouUpdateData).join(','));

    return zhouSuccess(res, { user: zhouUser }, '资料修改成功');
  } catch (zhouErr) {
    console.error('[修改资料失败]', zhouErr);
    return zhouFail(res, 500, '资料修改失败');
  }
}

module.exports = { zhouLogin, zhouRegister, zhouCheckUsername, zhouGetProfile, zhouUpdateProfile };
