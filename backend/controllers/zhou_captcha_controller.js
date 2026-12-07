/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图形验证码控制器，返回验证码 key 与 SVG 图片，答案只保存在服务端内存
 */

const { zhouSuccess, zhouFail } = require('../utils/zhou_response');
const { zhouCreateCaptcha } = require('../utils/zhou_captcha');

/**
 * GET /api/captcha
 * 生成 4 位图形验证码，5 分钟内有效，校验一次后立即失效
 */
async function zhouGetCaptcha(req, res) {
  try {
    const zhouCaptcha = zhouCreateCaptcha();

    console.log('[验证码] 生成成功 key=' + zhouCaptcha.key);

    return zhouSuccess(res, zhouCaptcha, '验证码获取成功');
  } catch (zhouErr) {
    console.error('[验证码生成失败]', zhouErr);
    return zhouFail(res, 500, '验证码生成失败');
  }
}

module.exports = { zhouGetCaptcha };
