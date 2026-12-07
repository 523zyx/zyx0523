/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：作品列表页脚本，负责分类筛选、分页、地址栏参数同步与作品卡片渲染
 */

(function () {
  'use strict';

  var ZHOU_PAGE_SIZE = 9;

  var zhouState = {
    category: Number(Zhou.getQuery('category')) || 0,
    page: Number(Zhou.getQuery('page')) || 1
  };

  var zhouTabs = document.getElementById('zhou_list_tabs');
  var zhouGrid = document.getElementById('zhou_list_grid');
  var zhouEmpty = document.getElementById('zhou_list_empty');
  var zhouPager = document.getElementById('zhou_list_pager');

  /**
   * 地址栏同步当前分类与页码，便于复制链接
   */
  function zhouSyncUrl() {
    var zhouParams = new URLSearchParams();
    if (zhouState.category > 0) {
      zhouParams.set('category', zhouState.category);
    }
    if (zhouState.page > 1) {
      zhouParams.set('page', zhouState.page);
    }

    var zhouQueryStr = zhouParams.toString();
    window.history.replaceState(null, '', 'list.html' + (zhouQueryStr ? '?' + zhouQueryStr : ''));
  }

  function zhouLoadWorks() {
    var zhouSkeleton = '';
    for (var zhouI = 0; zhouI < 6; zhouI++) {
      zhouSkeleton += '<div class="zhou_skeleton zhou_skeleton_card"></div>';
    }

    zhouGrid.innerHTML = zhouSkeleton;
    zhouEmpty.hidden = true;

    Zhou.get('/api/works/list', {
      page: zhouState.page,
      size: ZHOU_PAGE_SIZE,
      category: zhouState.category
    })
      .then(function (zhouData) {
        var zhouList = zhouData.list || [];

        if (!zhouList.length) {
          zhouGrid.innerHTML = '';
          zhouEmpty.hidden = false;
          zhouPager.innerHTML = '';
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
        zhouEmpty.hidden = false;
        zhouPager.innerHTML = '';
        Zhou.toast('作品加载失败：' + zhouErr.message, 'error');
      });
  }

  function zhouLoadCategories() {
    Zhou.get('/api/categories/list')
      .then(function (zhouData) {
        var zhouList = zhouData.list || [];
        var zhouHtml =
          '<button class="zhou_tab' +
          (zhouState.category === 0 ? ' zhou_is_active' : '') +
          '" type="button" data-id="0">全部</button>';

        zhouList.forEach(function (zhouItem) {
          zhouHtml +=
            '<button class="zhou_tab' +
            (Number(zhouItem.id) === zhouState.category ? ' zhou_is_active' : '') +
            '" type="button" data-id="' +
            Number(zhouItem.id) +
            '">' +
            Zhou.escape(zhouItem.name) +
            '<span class="zhou_tab_count">' +
            Number(zhouItem.work_count || 0) +
            '</span></button>';
        });

        zhouTabs.innerHTML = zhouHtml;
      })
      .catch(function (zhouErr) {
        console.error('[分类加载失败]', zhouErr);
        Zhou.toast('分类加载失败', 'error');
      });
  }

  /* 分类切换 */
  zhouTabs.addEventListener('click', function (zhouEvent) {
    var zhouBtn = zhouEvent.target.closest('.zhou_tab');
    if (!zhouBtn) {
      return;
    }

    Array.prototype.forEach.call(zhouTabs.querySelectorAll('.zhou_tab'), function (zhouItem) {
      zhouItem.classList.remove('zhou_is_active');
    });
    zhouBtn.classList.add('zhou_is_active');

    zhouState.category = Number(zhouBtn.getAttribute('data-id'));
    zhouState.page = 1;

    zhouSyncUrl();
    zhouLoadWorks();
  });

  /* 分页点击 */
  zhouPager.addEventListener('click', function (zhouEvent) {
    var zhouBtn = zhouEvent.target.closest('.zhou_pager_btn');
    if (!zhouBtn || zhouBtn.disabled) {
      return;
    }

    var zhouTarget = Number(zhouBtn.getAttribute('data-page'));
    if (zhouTarget < 1 || zhouTarget === zhouState.page) {
      return;
    }

    zhouState.page = zhouTarget;
    zhouSyncUrl();
    zhouLoadWorks();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* 搜索框：关键词为空时拦截提交 */
  document.getElementById('zhou_list_search').addEventListener('submit', function (zhouEvent) {
    var zhouKeyword = document.getElementById('zhou_list_kw').value.trim();
    if (!zhouKeyword) {
      zhouEvent.preventDefault();
      Zhou.toast('请先输入搜索关键词', 'error');
    }
  });

  zhouLoadCategories();
  zhouLoadWorks();
})();
