/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：全站公共脚本，提供 token 读写、接口请求封装与 401 拦截、滚动进度、导航吸顶、回到顶部、轻提示等公共能力
 */

(function () {
  'use strict';

  var ZHOU_TOKEN_KEY = 'zhou_token';
  var ZHOU_USER_KEY = 'zhou_user';
  var ZHOU_VIEW_KEY = 'zhou_view_history';
  var zhouReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== 一、本地存储：token 与用户信息 ===== */

  function zhouGetToken() {
    return localStorage.getItem(ZHOU_TOKEN_KEY) || '';
  }

  function zhouSetToken(zhouToken, zhouUser) {
    localStorage.setItem(ZHOU_TOKEN_KEY, zhouToken);
    if (zhouUser) {
      localStorage.setItem(ZHOU_USER_KEY, JSON.stringify(zhouUser));
    }
    console.log('[登录状态] token 已保存', zhouUser);
  }

  function zhouClearToken() {
    localStorage.removeItem(ZHOU_TOKEN_KEY);
    localStorage.removeItem(ZHOU_USER_KEY);
    console.log('[登录状态] token 已清除');
  }

  function zhouGetUser() {
    var zhouRaw = localStorage.getItem(ZHOU_USER_KEY);
    if (!zhouRaw) {
      return null;
    }
    try {
      return JSON.parse(zhouRaw);
    } catch (zhouErr) {
      console.error('[用户信息解析失败]', zhouErr);
      return null;
    }
  }

  function zhouIsLogin() {
    return Boolean(zhouGetToken());
  }

  /* ===== 二、接口请求封装与 401 拦截 ===== */

  /**
   * 统一请求：自动带 token、统一解析 { code, msg, data }
   * @param {string} zhouUrl 接口路径，如 /api/works/list
   * @param {Object} [zhouOptions] { method, body, auth }
   * @returns {Promise<any>} 成功时 resolve 接口的 data 字段
   */
  function zhouRequest(zhouUrl, zhouOptions) {
    var zhouOpt = zhouOptions || {};
    var zhouMethod = zhouOpt.method || 'GET';
    var zhouHeaders = {};

    if (zhouOpt.body !== undefined && zhouOpt.body !== null) {
      zhouHeaders['Content-Type'] = 'application/json';
    }

    if (zhouOpt.auth !== false && zhouGetToken()) {
      zhouHeaders.Authorization = 'Bearer ' + zhouGetToken();
    }

    console.log('[请求]', zhouMethod, zhouUrl, zhouOpt.body || '');

    return fetch(zhouUrl, {
      method: zhouMethod,
      headers: zhouHeaders,
      body: zhouOpt.body === undefined || zhouOpt.body === null ? undefined : JSON.stringify(zhouOpt.body)
    })
      .then(function (zhouRes) {
        return zhouRes.json();
      })
      .then(function (zhouResult) {
        console.log('[响应]', zhouUrl, zhouResult);

        if (zhouResult.code === 0) {
          return zhouResult.data;
        }

        if (zhouResult.code === 401) {
          zhouClearToken();

          var zhouPage = window.location.pathname.split('/').pop() || 'index.html';
          if (zhouPage !== 'login.html') {
            zhouToast(zhouResult.msg || '登录状态已失效，请重新登录', 'error');
            window.location.href = 'login.html?redirect=' + encodeURIComponent(zhouPage + window.location.search);
          }
        }

        console.error('[接口返回异常]', zhouResult);
        throw new Error(zhouResult.msg || '请求失败');
      })
      .catch(function (zhouErr) {
        console.error('[请求失败]', zhouUrl, zhouErr);
        throw zhouErr;
      });
  }

  /**
   * GET 快捷方法
   * @param {string} zhouUrl 接口路径
   * @param {Object} [zhouQuery] 查询参数对象
   */
  function zhouGet(zhouUrl, zhouQuery) {
    var zhouQueryStr = '';
    if (zhouQuery) {
      zhouQueryStr = Object.keys(zhouQuery)
        .filter(function (zhouKey) {
          return zhouQuery[zhouKey] !== undefined && zhouQuery[zhouKey] !== null;
        })
        .map(function (zhouKey) {
          return encodeURIComponent(zhouKey) + '=' + encodeURIComponent(zhouQuery[zhouKey]);
        })
        .join('&');
    }

    return zhouRequest(zhouUrl + (zhouQueryStr ? '?' + zhouQueryStr : ''), { method: 'GET' });
  }

  /* ===== 三、轻提示 ===== */

  function zhouToast(zhouMsg, zhouType) {
    var zhouArea = document.querySelector('.zhou_toast_area');
    if (!zhouArea) {
      zhouArea = document.createElement('div');
      zhouArea.className = 'zhou_toast_area';
      document.body.appendChild(zhouArea);
    }

    var zhouItem = document.createElement('div');
    zhouItem.className = 'zhou_toast' + (zhouType ? ' is_' + zhouType : '');
    zhouItem.textContent = zhouMsg;
    zhouArea.appendChild(zhouItem);

    window.setTimeout(function () {
      zhouItem.classList.add('zhou_is_out');
      window.setTimeout(function () {
        zhouItem.remove();
      }, 320);
    }, 2600);
  }

  /* ===== 四、通用工具 ===== */

  /**
   * 时间格式化：2026-12-07T06:12:35.000Z → 2026-12-07 14:12
   */
  function zhouFormatDate(zhouValue) {
    if (!zhouValue) {
      return '—';
    }

    var zhouDate = new Date(zhouValue);
    if (Number.isNaN(zhouDate.getTime())) {
      return String(zhouValue);
    }

    function zhouPad(zhouNum) {
      return zhouNum < 10 ? '0' + zhouNum : String(zhouNum);
    }

    return (
      zhouDate.getFullYear() +
      '-' +
      zhouPad(zhouDate.getMonth() + 1) +
      '-' +
      zhouPad(zhouDate.getDate()) +
      ' ' +
      zhouPad(zhouDate.getHours()) +
      ':' +
      zhouPad(zhouDate.getMinutes())
    );
  }

  /**
   * 读取地址栏参数
   */
  function zhouGetQuery(zhouName) {
    return new URLSearchParams(window.location.search).get(zhouName);
  }

  /**
   * 转义 HTML，避免接口内容破坏结构
   */
  function zhouEscape(zhouText) {
    return String(zhouText === undefined || zhouText === null ? '' : zhouText)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 浏览记录（localStorage，最多保留 20 条）
   */
  function zhouAddView(zhouWork) {
    if (!zhouWork || !zhouWork.id) {
      return;
    }

    var zhouList = zhouGetViews().filter(function (zhouItem) {
      return zhouItem.id !== zhouWork.id;
    });

    zhouList.unshift({
      id: zhouWork.id,
      title: zhouWork.title,
      cover: zhouWork.cover,
      time: Date.now()
    });

    localStorage.setItem(ZHOU_VIEW_KEY, JSON.stringify(zhouList.slice(0, 20)));
  }

  function zhouGetViews() {
    var zhouRaw = localStorage.getItem(ZHOU_VIEW_KEY);
    if (!zhouRaw) {
      return [];
    }
    try {
      return JSON.parse(zhouRaw);
    } catch (zhouErr) {
      console.error('[浏览记录解析失败]', zhouErr);
      return [];
    }
  }

  /**
   * 清空浏览记录
   */
  function zhouClearViews() {
    localStorage.removeItem(ZHOU_VIEW_KEY);
    console.log('[浏览记录] 已清空');
  }

  /* ===== 五、公共渲染片段 ===== */

  /**
   * 作品卡片 HTML（首页、列表页、搜索页共用）
   */
  function zhouWorkCardHtml(zhouWork) {
    var zhouCover = zhouWork.cover || 'images/zhou_work_1.svg';
    var zhouDate = zhouFormatDate(zhouWork.created_at).slice(0, 10);

    return (
      '<a class="zhou_work_card" href="detail.html?id=' +
      Number(zhouWork.id) +
      '">' +
      '<div class="zhou_work_cover">' +
      '<img src="' +
      zhouEscape(zhouCover) +
      '" alt="' +
      zhouEscape(zhouWork.title) +
      '" loading="lazy" />' +
      '<span class="zhou_work_cover_more">查看详情 →</span>' +
      '</div>' +
      '<div class="zhou_work_body">' +
      '<h3 class="zhou_work_title">' +
      zhouEscape(zhouWork.title) +
      '</h3>' +
      '<p class="zhou_work_summary">' +
      zhouEscape(zhouWork.summary) +
      '</p>' +
      '<div class="zhou_work_foot">' +
      '<span class="zhou_tag">' +
      zhouEscape(zhouWork.category_name || '未分类') +
      '</span>' +
      '<span class="zhou_work_meta"><i class="zhou_icon zhou_icon-heart"></i>' +
      Number(zhouWork.likes || 0) +
      ' · ' +
      zhouDate +
      '</span>' +
      '</div>' +
      '</div></a>'
    );
  }

  /**
   * 分页按钮渲染（列表页、搜索页、后台共用）
   * 点击事件由页面自行用事件委托绑定，按钮统一带 data-page
   */
  function zhouRenderPager(zhouContainer, zhouData) {
    var zhouTotal = Number(zhouData.total || 0);
    var zhouPage = Number(zhouData.page || 1);
    var zhouSize = Number(zhouData.size || 9);
    var zhouPages = Math.max(1, Math.ceil(zhouTotal / zhouSize));

    if (zhouPages <= 1) {
      zhouContainer.innerHTML = '<span class="zhou_pager_info">共 ' + zhouTotal + ' 条</span>';
      return;
    }

    var zhouStart = Math.max(1, zhouPage - 2);
    var zhouEnd = Math.min(zhouPages, zhouStart + 4);
    zhouStart = Math.max(1, zhouEnd - 4);

    var zhouHtml =
      '<button class="zhou_pager_btn" type="button" data-page="' +
      (zhouPage - 1) +
      '"' +
      (zhouPage <= 1 ? ' disabled' : '') +
      '>上一页</button>';

    for (var zhouI = zhouStart; zhouI <= zhouEnd; zhouI++) {
      zhouHtml +=
        '<button class="zhou_pager_btn' +
        (zhouI === zhouPage ? ' zhou_is_active' : '') +
        '" type="button" data-page="' +
        zhouI +
        '">' +
        zhouI +
        '</button>';
    }

    zhouHtml +=
      '<button class="zhou_pager_btn" type="button" data-page="' +
      (zhouPage + 1) +
      '"' +
      (zhouPage >= zhouPages ? ' disabled' : '') +
      '>下一页</button>';

    zhouHtml += '<span class="zhou_pager_info">共 ' + zhouTotal + ' 条 / ' + zhouPages + ' 页</span>';

    zhouContainer.innerHTML = zhouHtml;
  }

  /* ===== 六、页头交互与滚动效果 ===== */

  function zhouInitHeader() {
    var zhouHeader = document.querySelector('.zhou_site_header');
    if (!zhouHeader) {
      return;
    }

    // 滚动监听：吸顶样式切换
    window.addEventListener('scroll', function () {
      zhouHeader.classList.toggle('zhou_is_stuck', window.scrollY > 8);
    });
  }

  function zhouInitProgress() {
    var zhouBar = document.querySelector('.zhou_progress_bar');
    if (!zhouBar) {
      return;
    }

    // 滚动监听：顶部进度条
    window.addEventListener(
      'scroll',
      function () {
        var zhouMax = document.documentElement.scrollHeight - window.innerHeight;
        var zhouPercent = zhouMax > 0 ? (window.scrollY / zhouMax) * 100 : 0;
        zhouBar.style.width = Math.min(zhouPercent, 100).toFixed(2) + '%';
      },
      { passive: true }
    );
  }

  function zhouInitBackTop() {
    var zhouBtn = document.querySelector('.zhou_backtop');
    if (!zhouBtn) {
      return;
    }

    window.addEventListener(
      'scroll',
      function () {
        zhouBtn.classList.toggle('zhou_is_show', window.scrollY > 320);
      },
      { passive: true }
    );

    zhouBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: zhouReduceMotion ? 'auto' : 'smooth' });
    });
  }

  function zhouInitNavActive() {
    var zhouCurrent = window.location.pathname.split('/').pop() || 'index.html';
    var zhouLinks = document.querySelectorAll('.zhou_site_nav_link');

    Array.prototype.forEach.call(zhouLinks, function (zhouLink) {
      var zhouHref = (zhouLink.getAttribute('href') || '').split('?')[0].split('#')[0];
      if (zhouHref === zhouCurrent) {
        zhouLink.classList.add('zhou_is_active');
      }
    });
  }

  /**
   * 渲染页头右侧的登录入口：已登录显示昵称与头像，未登录显示登录按钮
   * 页面只需放置 <span data-zhou-user-entry></span>
   */
  function zhouInitUserEntry() {
    var zhouEntry = document.querySelector('[data-zhou-user-entry]');
    if (!zhouEntry) {
      return;
    }

    var zhouUser = zhouGetUser();

    if (zhouIsLogin() && zhouUser) {
      var zhouName = zhouUser.nickname || zhouUser.username || '用户';
      zhouEntry.innerHTML =
        '<a class="zhou_user_chip" href="profile.html">' +
        '<span class="zhou_avatar">' +
        zhouEscape(String(zhouName).slice(0, 1)) +
        '</span>' +
        '<span>' +
        zhouEscape(zhouName) +
        '</span>' +
        '</a>';
    } else {
      zhouEntry.innerHTML = '<a class="zhou_btn zhou_btn_ghost zhou_btn_small" href="login.html">登录</a>';
    }
  }

  /**
   * 后台入口拦截：未登录引导登录，非管理员原地提示，避免直接跳走造成「闪退」
   */
  function zhouInitAdminEntry() {
    document.addEventListener('click', function (zhouEvent) {
      var zhouLink = zhouEvent.target.closest ? zhouEvent.target.closest('a[href="admin.html"]') : null;
      if (!zhouLink) {
        return;
      }

      var zhouUser = zhouGetUser();

      if (!zhouIsLogin()) {
        zhouEvent.preventDefault();
        zhouToast('请先用管理员账号登录后再进入后台', 'error');
        window.setTimeout(function () {
          window.location.href = 'login.html?redirect=' + encodeURIComponent('admin.html');
        }, 900);
        return;
      }

      if (!zhouUser || zhouUser.role !== 'admin') {
        zhouEvent.preventDefault();
        zhouToast('当前账号不是管理员，无法进入后台', 'error');
      }
    });
  }

  /**
   * 页面初始化：页头、进度条、回到顶部、导航高亮、登录入口、后台入口
   */
  function zhouInitPage() {
    zhouInitHeader();
    zhouInitProgress();
    zhouInitBackTop();
    zhouInitNavActive();
    zhouInitUserEntry();
    zhouInitAdminEntry();
  }

  window.Zhou = {
    tokenKey: ZHOU_TOKEN_KEY,
    getToken: zhouGetToken,
    setToken: zhouSetToken,
    clearToken: zhouClearToken,
    getUser: zhouGetUser,
    isLogin: zhouIsLogin,
    request: zhouRequest,
    get: zhouGet,
    toast: zhouToast,
    formatDate: zhouFormatDate,
    getQuery: zhouGetQuery,
    escape: zhouEscape,
    addView: zhouAddView,
    getViews: zhouGetViews,
    clearViews: zhouClearViews,
    workCard: zhouWorkCardHtml,
    renderPager: zhouRenderPager,
    initPage: zhouInitPage
  };

  document.addEventListener('DOMContentLoaded', zhouInitPage);
})();
