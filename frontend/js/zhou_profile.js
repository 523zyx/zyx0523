/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：个人中心脚本，负责登录拦截、资料展示与修改、我的收藏、浏览记录、退出登录
 */

(function () {
  'use strict';

  if (!Zhou.isLogin()) {
    console.warn('[未登录] 个人中心需要登录，正在跳转登录页');
    Zhou.toast('请先登录后再访问个人中心', 'error');
    window.location.replace('login.html?redirect=' + encodeURIComponent('profile.html'));
    return;
  }

  var ZHOU_EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var ZHOU_ROLE_TEXT = { admin: '管理员', user: '普通用户' };

  var zhouAvatar = document.getElementById('zhou_profile_avatar');
  var zhouName = document.getElementById('zhou_profile_name');
  var zhouUsername = document.getElementById('zhou_profile_username');
  var zhouEmailText = document.getElementById('zhou_profile_email');
  var zhouRoleText = document.getElementById('zhou_profile_role');
  var zhouCreatedText = document.getElementById('zhou_profile_created');
  var zhouLikeCount = document.getElementById('zhou_profile_like_count');
  var zhouViewCount = document.getElementById('zhou_profile_view_count');
  var zhouAdminLink = document.getElementById('zhou_profile_admin');

  var zhouForm = document.getElementById('zhou_profile_form');
  var zhouNicknameInput = document.getElementById('zhou_profile_nickname');
  var zhouEmailInput = document.getElementById('zhou_profile_email_input');
  var zhouOldPasswordInput = document.getElementById('zhou_profile_old_password');
  var zhouNewPasswordInput = document.getElementById('zhou_profile_new_password');
  var zhouFormError = document.getElementById('zhou_profile_form_error');
  var zhouSubmit = document.getElementById('zhou_profile_submit');

  var zhouLikesBox = document.getElementById('zhou_profile_likes');
  var zhouLikesEmpty = document.getElementById('zhou_profile_likes_empty');
  var zhouViewsBox = document.getElementById('zhou_profile_views');
  var zhouViewsEmpty = document.getElementById('zhou_profile_views_empty');

  /**
   * 渲染用户资料
   */
  function zhouRenderUser(zhouUser) {
    var zhouNickname = zhouUser.nickname || zhouUser.username;
    var zhouRole = ZHOU_ROLE_TEXT[zhouUser.role] || '普通用户';

    zhouAvatar.textContent = String(zhouNickname).slice(0, 1);
    zhouName.textContent = zhouNickname;
    zhouUsername.textContent = '用户名：' + zhouUser.username;
    zhouEmailText.textContent = '邮箱：' + (zhouUser.email || '未填写');
    zhouRoleText.textContent = '角色：' + zhouRole;
    zhouCreatedText.textContent = '注册时间：' + Zhou.formatDate(zhouUser.created_at);

    zhouNicknameInput.value = zhouUser.nickname || '';
    zhouEmailInput.value = zhouUser.email || '';

    if (zhouUser.role === 'admin') {
      zhouAdminLink.hidden = false;
    }

    // 同步更新本地缓存，刷新页头昵称
    Zhou.setToken(Zhou.getToken(), {
      id: zhouUser.id,
      username: zhouUser.username,
      nickname: zhouUser.nickname,
      email: zhouUser.email,
      avatar: zhouUser.avatar,
      role: zhouUser.role,
      status: zhouUser.status,
      created_at: zhouUser.created_at
    });

    var zhouEntry = document.querySelector('[data-zhou-user-entry]');
    if (zhouEntry) {
      zhouEntry.innerHTML =
        '<a class="zhou_user_chip" href="profile.html">' +
        '<span class="zhou_avatar">' +
        Zhou.escape(String(zhouNickname).slice(0, 1)) +
        '</span><span>' +
        Zhou.escape(zhouNickname) +
        '</span></a>';
    }
  }

  /**
   * 渲染我的收藏
   */
  function zhouRenderLikes(zhouLikes) {
    var zhouList = zhouLikes || [];
    zhouLikeCount.textContent = String(zhouList.length);
    zhouLikesEmpty.hidden = zhouList.length > 0;

    zhouLikesBox.innerHTML = zhouList
      .map(function (zhouWork) {
        return Zhou.workCard(zhouWork);
      })
      .join('');
  }

  /**
   * 渲染浏览记录（本地存储）
   */
  function zhouRenderViews() {
    var zhouList = Zhou.getViews();
    zhouViewCount.textContent = String(zhouList.length);
    zhouViewsEmpty.hidden = zhouList.length > 0;

    zhouViewsBox.innerHTML = zhouList
      .map(function (zhouItem) {
        return (
          '<a class="zhou_history_item" href="detail.html?id=' +
          Number(zhouItem.id) +
          '">' +
          '<span class="zhou_history_cover"><img src="' +
          Zhou.escape(zhouItem.cover || 'images/zhou_work_1.svg') +
          '" alt="' +
          Zhou.escape(zhouItem.title) +
          '" loading="lazy" /></span>' +
          '<span class="zhou_history_body"><span class="zhou_history_title">' +
          Zhou.escape(zhouItem.title) +
          '</span><span class="zhou_history_time">浏览于 ' +
          Zhou.formatDate(zhouItem.time) +
          '</span></span></a>'
        );
      })
      .join('');
  }

  /**
   * 加载当前用户资料与收藏
   */
  function zhouLoadProfile() {
    Zhou.get('/api/user/profile')
      .then(function (zhouData) {
        zhouRenderUser(zhouData.user);
        zhouRenderLikes(zhouData.likes);
      })
      .catch(function (zhouErr) {
        zhouFormError.textContent = '资料加载失败：' + zhouErr.message;
        Zhou.toast('资料加载失败', 'error');
      });
  }

  /* 选项卡切换 */
  document.getElementById('zhou_profile_tabs').addEventListener('click', function (zhouEvent) {
    var zhouBtn = zhouEvent.target.closest('.zhou_tab');
    if (!zhouBtn) {
      return;
    }

    Array.prototype.forEach.call(
      document.querySelectorAll('#zhou_profile_tabs .zhou_tab'),
      function (zhouItem) {
        zhouItem.classList.remove('zhou_is_active');
      }
    );
    zhouBtn.classList.add('zhou_is_active');

    Array.prototype.forEach.call(
      document.querySelectorAll('.zhou_tab_panel'),
      function (zhouPanel) {
        zhouPanel.classList.remove('zhou_is_active');
      }
    );

    var zhouPanelId = zhouBtn.getAttribute('data-tab');
    var zhouPanel = document.getElementById(zhouPanelId);
    if (zhouPanel) {
      zhouPanel.classList.add('zhou_is_active');
    }
  });

  /* 保存资料 */
  zhouForm.addEventListener('submit', function (zhouEvent) {
    zhouEvent.preventDefault();
    zhouFormError.textContent = '';

    var zhouBody = {};
    var zhouNickname = zhouNicknameInput.value.trim();
    var zhouEmail = zhouEmailInput.value.trim();
    var zhouOldPassword = zhouOldPasswordInput.value;
    var zhouNewPassword = zhouNewPasswordInput.value;

    if (zhouNickname) {
      zhouBody.nickname = zhouNickname;
    }

    if (zhouEmail) {
      if (!ZHOU_EMAIL_REG.test(zhouEmail)) {
        zhouFormError.textContent = '邮箱格式不正确';
        return;
      }
      zhouBody.email = zhouEmail;
    }

    if (zhouNewPassword) {
      if (zhouNewPassword.length < 6 || zhouNewPassword.length > 32) {
        zhouFormError.textContent = '新密码长度需为 6-32 位';
        return;
      }
      if (!zhouOldPassword) {
        zhouFormError.textContent = '修改密码时需填写原密码';
        return;
      }
      zhouBody.old_password = zhouOldPassword;
      zhouBody.new_password = zhouNewPassword;
    }

    zhouSubmit.disabled = true;
    zhouSubmit.textContent = '保存中…';

    Zhou.request('/api/user/profile', { method: 'PUT', body: zhouBody })
      .then(function (zhouData) {
        zhouRenderUser(zhouData.user);
        zhouOldPasswordInput.value = '';
        zhouNewPasswordInput.value = '';
        Zhou.toast('资料修改成功', 'ok');
      })
      .catch(function (zhouErr) {
        zhouFormError.textContent = zhouErr.message;
        Zhou.toast('修改失败：' + zhouErr.message, 'error');
      })
      .finally(function () {
        zhouSubmit.disabled = false;
        zhouSubmit.textContent = '保存修改';
      });
  });

  /* 清空浏览记录 */
  document.getElementById('zhou_profile_clear_views').addEventListener('click', function () {
    Zhou.clearViews();
    zhouRenderViews();
    Zhou.toast('浏览记录已清空', 'ok');
  });

  /* 退出登录 */
  document.getElementById('zhou_profile_logout').addEventListener('click', function () {
    Zhou.clearToken();
    Zhou.toast('已退出登录', 'ok');
    window.setTimeout(function () {
      window.location.href = 'index.html';
    }, 500);
  });

  zhouLoadProfile();
  zhouRenderViews();
})();
