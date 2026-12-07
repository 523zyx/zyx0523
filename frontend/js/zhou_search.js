/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：搜索页脚本，负责关键词搜索、搜索历史（localStorage）、分页与空状态展示
 */

(function () {
  'use strict';

  var ZHOU_HISTORY_KEY = 'zhou_search_history';
  var ZHOU_HISTORY_MAX = 8;
  var ZHOU_PAGE_SIZE = 9;

  var zhouState = { kw: '', page: 1 };

  var zhouForm = document.getElementById('zhou_search_form');
  var zhouInput = document.getElementById('zhou_search_input');
  var zhouHistoryBox = document.getElementById('zhou_search_history');
  var zhouChips = document.getElementById('zhou_search_chips');
  var zhouInfo = document.getElementById('zhou_search_info');
  var zhouGrid = document.getElementById('zhou_search_grid');
  var zhouEmpty = document.getElementById('zhou_search_empty');
  var zhouEmptyTitle = document.getElementById('zhou_search_empty_title');
  var zhouEmptyDesc = document.getElementById('zhou_search_empty_desc');
  var zhouPager = document.getElementById('zhou_search_pager');

  /* ===== 搜索历史 ===== */

  function zhouGetHistory() {
    var zhouRaw = localStorage.getItem(ZHOU_HISTORY_KEY);
    if (!zhouRaw) {
      return [];
    }
    try {
      var zhouList = JSON.parse(zhouRaw);
      return Array.isArray(zhouList) ? zhouList : [];
    } catch (zhouErr) {
      console.error('[搜索历史解析失败]', zhouErr);
      return [];
    }
  }

  function zhouRenderHistory() {
    var zhouList = zhouGetHistory();
    zhouHistoryBox.hidden = zhouList.length === 0;

    zhouChips.innerHTML = zhouList
      .map(function (zhouKw) {
        return (
          '<button class="zhou_chip" type="button" data-kw="' +
          Zhou.escape(zhouKw) +
          '">' +
          Zhou.escape(zhouKw) +
          '</button> '
        );
      })
      .join('');
  }

  function zhouAddHistory(zhouKw) {
    var zhouList = zhouGetHistory().filter(function (zhouItem) {
      return zhouItem !== zhouKw;
    });

    zhouList.unshift(zhouKw);
    localStorage.setItem(ZHOU_HISTORY_KEY, JSON.stringify(zhouList.slice(0, ZHOU_HISTORY_MAX)));
    zhouRenderHistory();
  }

  /* ===== 搜索与渲染 ===== */

  function zhouSetUrl(zhouKw, zhouPage) {
    var zhouParams = new URLSearchParams();
    if (zhouKw) {
      zhouParams.set('kw', zhouKw);
    }
    if (zhouPage > 1) {
      zhouParams.set('page', zhouPage);
    }

    var zhouQueryStr = zhouParams.toString();
    window.history.replaceState(null, '', 'search.html' + (zhouQueryStr ? '?' + zhouQueryStr : ''));
  }

  function zhouShowEmpty(zhouTitle, zhouDesc) {
    zhouEmptyTitle.textContent = zhouTitle;
    zhouEmptyDesc.textContent = zhouDesc;
    zhouEmpty.hidden = false;
    zhouGrid.innerHTML = '';
    zhouPager.innerHTML = '';
  }

  function zhouSearch(zhouKeyword, zhouPage) {
    var zhouKw = String(zhouKeyword || '').trim();
    zhouState.kw = zhouKw;
    zhouState.page = zhouPage || 1;

    zhouInfo.hidden = true;
    zhouEmpty.hidden = true;
    zhouPager.innerHTML = '';

    if (!zhouKw) {
      zhouGrid.innerHTML = '';
      zhouShowEmpty('输入关键词开始搜索', '可以搜索作品标题、摘要、技术栈与标签');
      return;
    }

    var zhouSkeleton = '';
    for (var zhouI = 0; zhouI < 3; zhouI++) {
      zhouSkeleton += '<div class="zhou_skeleton zhou_skeleton_card"></div>';
    }
    zhouGrid.innerHTML = zhouSkeleton;

    Zhou.get('/api/works/search', { kw: zhouKw, page: zhouState.page, size: ZHOU_PAGE_SIZE })
      .then(function (zhouData) {
        var zhouList = zhouData.list || [];

        zhouInfo.hidden = false;
        zhouInfo.innerHTML =
          '关键词 <b>「' +
          Zhou.escape(zhouData.keyword || zhouKw) +
          '」</b> 共找到 ' +
          Number(zhouData.total || 0) +
          ' 个作品';

        if (!zhouList.length) {
          zhouShowEmpty('没有找到相关作品', '换一个关键词试试，例如「接口」「动效」');
          return;
        }

        zhouGrid.innerHTML = zhouList
          .map(function (zhouWork) {
            return Zhou.workCard(zhouWork);
          })
          .join('');

        Zhou.renderPager(zhouPager, {
          total: zhouData.total,
          page: zhouData.page,
          size: zhouData.size
        });
      })
      .catch(function (zhouErr) {
        zhouGrid.innerHTML = '';
        zhouShowEmpty('搜索失败', zhouErr.message || '请稍后重试');
        Zhou.toast('搜索失败：' + zhouErr.message, 'error');
      });
  }

  /* ===== 事件绑定 ===== */

  zhouForm.addEventListener('submit', function (zhouEvent) {
    zhouEvent.preventDefault();

    var zhouKw = zhouInput.value.trim();

    if (!zhouKw) {
      Zhou.toast('请先输入搜索关键词', 'error');
      zhouInput.focus();
      return;
    }

    zhouAddHistory(zhouKw);
    zhouSetUrl(zhouKw, 1);
    zhouSearch(zhouKw, 1);
  });

  zhouChips.addEventListener('click', function (zhouEvent) {
    var zhouBtn = zhouEvent.target.closest('.zhou_chip');
    if (!zhouBtn) {
      return;
    }

    zhouInput.value = zhouBtn.getAttribute('data-kw');
    zhouAddHistory(zhouInput.value);
    zhouSetUrl(zhouInput.value, 1);
    zhouSearch(zhouInput.value, 1);
  });

  document.getElementById('zhou_search_clear').addEventListener('click', function () {
    localStorage.removeItem(ZHOU_HISTORY_KEY);
    zhouRenderHistory();
    Zhou.toast('搜索历史已清空', 'ok');
  });

  zhouPager.addEventListener('click', function (zhouEvent) {
    var zhouBtn = zhouEvent.target.closest('.zhou_pager_btn');
    if (!zhouBtn || zhouBtn.disabled) {
      return;
    }

    var zhouTarget = Number(zhouBtn.getAttribute('data-page'));
    if (zhouTarget < 1 || zhouTarget === zhouState.page) {
      return;
    }

    zhouSetUrl(zhouState.kw, zhouTarget);
    zhouSearch(zhouState.kw, zhouTarget);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ===== 初始化 ===== */

  zhouRenderHistory();

  var zhouInitKw = Zhou.getQuery('kw');
  var zhouInitPage = Number(Zhou.getQuery('page')) || 1;

  if (zhouInitKw) {
    zhouInput.value = zhouInitKw;
    zhouAddHistory(zhouInitKw);
    zhouSearch(zhouInitKw, zhouInitPage);
  } else {
    zhouSearch('', 1);
  }
})();
