/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：登录页脚本，负责图形验证码获取与刷新、表单校验、登录接口调用、token 保存与跳转
 */

(function () {
  'use strict';

  var zhouCaptchaKey = '';

  var zhouForm = document.getElementById('zhou_login_form');
  var zhouUsernameInput = document.getElementById('zhou_login_username');
  var zhouPasswordInput = document.getElementById('zhou_login_password');
  var zhouCaptchaInput = document.getElementById('zhou_login_captcha');
  var zhouCaptchaImg = document.getElementById('zhou_login_captcha_img');
  var zhouSubmit = document.getElementById('zhou_login_submit');

  function zhouSetError(zhouId, zhouMsg) {
    document.getElementById(zhouId).textContent = zhouMsg || '';
  }

  function zhouClearErrors() {
    zhouSetError('zhou_login_username_error', '');
    zhouSetError('zhou_login_password_error', '');
    zhouSetError('zhou_login_captcha_error', '');
  }

  /**
   * 获取图形验证码：答案只存服务端，前端只拿 key 与 SVG 图片
   */
  function zhouLoadCaptcha() {
    zhouCaptchaImg.alt = '验证码加载中…';

    Zhou.get('/api/captcha')
      .then(function (zhouData) {
        zhouCaptchaKey = zhouData.key;
        zhouCaptchaImg.src = zhouData.image;
        zhouCaptchaImg.alt = '图形验证码';
      })
      .catch(function (zhouErr) {
        console.error('[验证码获取失败]', zhouErr);
        zhouCaptchaImg.alt = '验证码加载失败，点击重试';
        Zhou.toast('验证码加载失败，请点击图片重试', 'error');
      });
  }

  /**
   * 登录成功后的跳转地址：优先使用 redirect 参数
   */
  function zhouRedirectTarget() {
    var zhouRedirect = Zhou.getQuery('redirect');
    if (zhouRedirect && /^[A-Za-z0-9_\-./?=&%]+$/.test(zhouRedirect)) {
      return zhouRedirect;
    }
    return 'index.html';
  }

  zhouCaptchaImg.addEventListener('click', zhouLoadCaptcha);

  // 从注册页跳转过来时自动回填用户名
  var zhouPrefillUsername = Zhou.getQuery('username');
  if (zhouPrefillUsername) {
    zhouUsernameInput.value = zhouPrefillUsername;
    zhouPasswordInput.focus();
  }

  zhouForm.addEventListener('submit', function (zhouEvent) {
    zhouEvent.preventDefault();
    zhouClearErrors();

    var zhouUsername = zhouUsernameInput.value.trim();
    var zhouPassword = zhouPasswordInput.value;
    var zhouCaptchaCode = zhouCaptchaInput.value.trim();
    var zhouValid = true;

    if (!zhouUsername) {
      zhouSetError('zhou_login_username_error', '请输入用户名');
      zhouValid = false;
    }

    if (!zhouPassword) {
      zhouSetError('zhou_login_password_error', '请输入密码');
      zhouValid = false;
    }

    if (!zhouCaptchaCode) {
      zhouSetError('zhou_login_captcha_error', '请输入图形验证码');
      zhouValid = false;
    } else if (zhouCaptchaCode.length !== 4) {
      zhouSetError('zhou_login_captcha_error', '验证码为 4 位字符');
      zhouValid = false;
    }

    if (!zhouValid) {
      console.error('[登录表单校验失败]');
      return;
    }

    zhouSubmit.disabled = true;
    zhouSubmit.textContent = '登录中…';

    Zhou.request('/api/user/login', {
      method: 'POST',
      auth: false,
      body: {
        username: zhouUsername,
        password: zhouPassword,
        captcha_key: zhouCaptchaKey,
        captcha_code: zhouCaptchaCode
      }
    })
      .then(function (zhouData) {
        Zhou.setToken(zhouData.token, zhouData.user);
        Zhou.toast('登录成功，欢迎回来 ' + (zhouData.user.nickname || zhouData.user.username), 'ok');

        window.setTimeout(function () {
          window.location.href = zhouRedirectTarget();
        }, 600);
      })
      .catch(function (zhouErr) {
        Zhou.toast('登录失败：' + zhouErr.message, 'error');
        zhouSetError('zhou_login_captcha_error', zhouErr.message);
        zhouCaptchaInput.value = '';
        zhouLoadCaptcha();
      })
      .finally(function () {
        zhouSubmit.disabled = false;
        zhouSubmit.textContent = '登录';
      });
  });

  zhouLoadCaptcha();
})();
