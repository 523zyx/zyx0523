/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图形验证码工具，自行拼接 SVG 生成验证码，不依赖任何第三方库；
 *       验证码保存在服务端内存（带 5 分钟过期），前端只拿到 key 与图片，答案不外泄
 */

const zhouCrypto = require('crypto');

// 验证码缓存：key -> { code, expireAt }
const zhouCaptchaStore = new Map();

// 有效期 5 分钟
const ZHOU_CAPTCHA_TTL = 5 * 60 * 1000;

// 去掉了容易混淆的 0/O/1/I
const ZHOU_CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * 生成指定区间的随机整数
 * @param {number} zhouMin 最小值
 * @param {number} zhouMax 最大值
 * @returns {number} 随机整数
 */
function zhouRandomInt(zhouMin, zhouMax) {
  return Math.floor(Math.random() * (zhouMax - zhouMin + 1)) + zhouMin;
}

/**
 * 清理已过期的验证码，避免内存持续增长
 */
function zhouCleanExpired() {
  const zhouNow = Date.now();
  zhouCaptchaStore.forEach(function (zhouItem, zhouKey) {
    if (zhouItem.expireAt <= zhouNow) {
      zhouCaptchaStore.delete(zhouKey);
    }
  });
}

/**
 * 生成 4 位验证码文本
 * @returns {string} 验证码
 */
function zhouBuildCode() {
  let zhouCode = '';
  for (let zhouIndex = 0; zhouIndex < 4; zhouIndex += 1) {
    zhouCode += ZHOU_CAPTCHA_CHARS[zhouRandomInt(0, ZHOU_CAPTCHA_CHARS.length - 1)];
  }
  return zhouCode;
}

/**
 * 用验证码文本拼出 SVG 图片（含干扰线与随机倾斜、随机颜色）
 * @param {string} zhouCode 验证码文本
 * @returns {string} SVG 字符串
 */
function zhouBuildSvg(zhouCode) {
  let zhouNoise = '';

  // 干扰线
  for (let zhouIndex = 0; zhouIndex < 5; zhouIndex += 1) {
    zhouNoise +=
      '<line x1="' + zhouRandomInt(0, 120) + '" y1="' + zhouRandomInt(0, 40) +
      '" x2="' + zhouRandomInt(0, 120) + '" y2="' + zhouRandomInt(0, 40) +
      '" stroke="rgba(56, 189, 248, 0.45)" stroke-width="1" />';
  }

  // 干扰点
  for (let zhouIndex = 0; zhouIndex < 26; zhouIndex += 1) {
    zhouNoise +=
      '<circle cx="' + zhouRandomInt(0, 120) + '" cy="' + zhouRandomInt(0, 40) +
      '" r="1" fill="rgba(168, 85, 247, 0.55)" />';
  }

  // 字符
  let zhouTexts = '';
  const zhouColors = ['#38bdf8', '#a855f7', '#f472b6', '#facc15', '#4ade80'];
  for (let zhouIndex = 0; zhouIndex < zhouCode.length; zhouIndex += 1) {
    const zhouX = 14 + zhouIndex * 26;
    const zhouY = zhouRandomInt(26, 32);
    const zhouRotate = zhouRandomInt(-18, 18);
    const zhouColor = zhouColors[zhouRandomInt(0, zhouColors.length - 1)];
    zhouTexts +=
      '<text x="' + zhouX + '" y="' + zhouY + '" fill="' + zhouColor +
      '" font-family="Consolas, monospace" font-size="24" font-weight="700"' +
      ' transform="rotate(' + zhouRotate + ' ' + zhouX + ' ' + zhouY + ')">' +
      zhouCode[zhouIndex] + '</text>';
  }

  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40">' +
    '<rect width="120" height="40" rx="8" fill="#0f172a" />' +
    zhouNoise +
    zhouTexts +
    '</svg>'
  );
}

/**
 * 生成验证码：返回前端需要的 key 与图片（base64 data URI），答案只留在服务端
 * @returns {{key: string, image: string, expires_in: number}} 验证码信息
 */
function zhouCreateCaptcha() {
  zhouCleanExpired();

  const zhouCode = zhouBuildCode();
  const zhouKey = zhouCrypto.randomUUID();
  const zhouExpireAt = Date.now() + ZHOU_CAPTCHA_TTL;

  zhouCaptchaStore.set(zhouKey, { code: zhouCode, expireAt: zhouExpireAt });

  const zhouSvg = zhouBuildSvg(zhouCode);
  const zhouImage = 'data:image/svg+xml;base64,' + Buffer.from(zhouSvg).toString('base64');

  return { key: zhouKey, image: zhouImage, expires_in: Math.floor(ZHOU_CAPTCHA_TTL / 1000) };
}

/**
 * 读取验证码答案（内部校验与自测脚本使用，不对外暴露接口）
 * @param {string} zhouKey 验证码 key
 * @returns {string|null} 验证码文本
 */
function zhouReadCaptchaCode(zhouKey) {
  const zhouItem = zhouCaptchaStore.get(zhouKey);
  return zhouItem ? zhouItem.code : null;
}

/**
 * 校验验证码：不区分大小写，校验一次后立即失效（无论对错）
 * @param {string} zhouKey 验证码 key
 * @param {string} zhouInput 用户填写的验证码
 * @returns {boolean} 是否正确
 */
function zhouVerifyCaptcha(zhouKey, zhouInput) {
  if (!zhouKey || !zhouInput) {
    return false;
  }

  const zhouItem = zhouCaptchaStore.get(String(zhouKey));
  if (!zhouItem) {
    return false;
  }

  zhouCaptchaStore.delete(String(zhouKey));

  if (zhouItem.expireAt <= Date.now()) {
    return false;
  }

  return zhouItem.code.toUpperCase() === String(zhouInput).trim().toUpperCase();
}

module.exports = { zhouCreateCaptcha, zhouVerifyCaptcha, zhouReadCaptchaCode };
