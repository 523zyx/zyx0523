/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：注册页脚本，负责正则校验、用户名失焦异步查重、注册接口调用与成功跳转登录页
 */

(function () {
  'use strict';

  var ZHOU_USERNAME_REG = /^[A-Za-z0-9_]{4,16}$/;
  var ZHOU_EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var zhouForm = document.getElementById('zhou_register_form');
  var zhouUsernameInput = document.getElementById('zhou_register_username');
  var zhouNicknameInput = document.getElementById('zhou_register_nickname');
  var zhouEmailInput = document.getElementById('zhou_register_email');
  var zhouPasswordInput = document.getElementById('zhou_register_password');
  var zhouConfirmInput = document.getElementById('zhou_register_confirm');
  var zhouSubmit = document.getElementById('zhou_register_submit');
  var zhouUsernameHint = document.getElementById('zhou_register_username_hint');

  function zhouSetError(zhouId, zhouMsg) {
    document.getElementById(zhouId).textContent = zhouMsg || '';
  }

  function zhouClearErrors() {
    zhouSetError('zhou_register_username_error', '');
    zhouSetError('zhou_register_nickname_error', '');
    zhouSetError('zhou_register_email_error', '');
    zhouSetError('zhou_register_password_error', '');
    zhouSetError('zhou_register_confirm_error', '');
  }

  /**
   * 用户名失焦：先做格式校验，再异步查重
   */
  zhouUsernameInput.addEventListener('blur', function () {
    var zhouUsername = zhouUsernameInput.value.trim();

    if (!zhouUsername) {
      return;
    }

    if (!ZHOU_USERNAME_REG.test(zhouUsername)) {
      zhouSetError('zhou_register_username_error', '用户名需为 4-16 位字母、数字或下划线');
      return;
    }

    zhouSetError('zhou_register_username_error', '');
    zhouUsernameHint.textContent = '正在校验用户名…';

    Zhou.get('/api/user/check', { username: zhouUsername })
      .then(function (zhouData) {
        if (zhouData.exists) {
          zhouSetError('zhou_register_username_error', '该用户名已被注册');
          zhouUsernameHint.textContent = '换一个用户名试试';
        } else {
          zhouSetError('zhou_register_username_error', '');
          zhouUsernameHint.textContent = '用户名可用';
        }
      })
      .catch(function (zhouErr) {
        zhouUsernameHint.textContent = '用户名校验失败：' + zhouErr.message;
      });
  });

  zhouUsernameInput.addEventListener('input', function () {
    zhouSetError('zhou_register_username_error', '');
    zhouUsernameHint.textContent = '用于登录，注册后不可修改';
  });

  /**
   * 提交注册
   */
  zhouForm.addEventListener('submit', function (zhouEvent) {
    zhouEvent.preventDefault();
    zhouClearErrors();

    var zhouUsername = zhouUsernameInput.value.trim();
    var zhouNickname = zhouNicknameInput.value.trim();
    var zhouEmail = zhouEmailInput.value.trim();
    var zhouPassword = zhouPasswordInput.value;
    var zhouConfirm = zhouConfirmInput.value;
    var zhouValid = true;

    if (!ZHOU_USERNAME_REG.test(zhouUsername)) {
      zhouSetError('zhou_register_username_error', '用户名需为 4-16 位字母、数字或下划线');
      zhouValid = false;
    }

    if (zhouNickname.length > 32) {
      zhouSetError('zhou_register_nickname_error', '昵称不能超过 32 个字符');
      zhouValid = false;
    }

    if (zhouEmail && !ZHOU_EMAIL_REG.test(zhouEmail)) {
      zhouSetError('zhou_register_email_error', '邮箱格式不正确');
      zhouValid = false;
    }

    if (zhouPassword.length < 6 || zhouPassword.length > 32) {
      zhouSetError('zhou_register_password_error', '密码长度需为 6-32 位');
      zhouValid = false;
    }

    if (zhouPassword !== zhouConfirm) {
      zhouSetError('zhou_register_confirm_error', '两次输入的密码不一致');
      zhouValid = false;
    }

    if (!zhouValid) {
      console.error('[注册表单校验失败]');
      return;
    }

    zhouSubmit.disabled = true;
    zhouSubmit.textContent = '注册中…';

    Zhou.request('/api/user/register', {
      method: 'POST',
      auth: false,
      body: {
        username: zhouUsername,
        password: zhouPassword,
        confirm_password: zhouConfirm,
        nickname: zhouNickname,
        email: zhouEmail
      }
    })
      .then(function () {
        Zhou.toast('注册成功，正在前往登录页', 'ok');
        window.setTimeout(function () {
          window.location.href = 'login.html?username=' + encodeURIComponent(zhouUsername);
        }, 800);
      })
      .catch(function (zhouErr) {
        Zhou.toast('注册失败：' + zhouErr.message, 'error');
        zhouSetError('zhou_register_username_error', zhouErr.message);
      })
      .finally(function () {
        zhouSubmit.disabled = false;
        zhouSubmit.textContent = '注册';
      });
  });
})();
