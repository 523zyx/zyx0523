/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理脚本，负责管理员鉴权、hash 视图切换、作品/分类/用户三套 CRUD 与 ECharts 数据看板
 */

(function () {
  'use strict';

  /* ===== 一、管理员鉴权 ===== */

  var zhouCurrentUser = Zhou.getUser();

  if (!Zhou.isLogin()) {
    window.location.replace('login.html?redirect=' + encodeURIComponent('admin.html'));
    return;
  }

  if (!zhouCurrentUser || zhouCurrentUser.role !== 'admin') {
    Zhou.toast('当前账号不是管理员，请退出后用管理员账号登录', 'error');
    window.setTimeout(function () {
      window.location.replace('index.html');
    }, 1600);
    return;
  }

  /* ===== 二、状态与常量 ===== */

  var ZHOU_VIEW_META = {
    dashboard: { title: '数据看板', subtitle: '站点数据总览与分类分布' },
    works: { title: '作品管理', subtitle: '新增、编辑、删除作品，支持关键词搜索与分页' },
    categories: { title: '分类管理', subtitle: '维护作品分类，分类下仍有作品时不可删除' },
    users: { title: '用户管理', subtitle: '维护用户资料、角色与状态，可重置密码' }
  };

  var zhouState = {
    works: { page: 1, size: 10, kw: '', loaded: false },
    categories: { page: 1, size: 10, kw: '', loaded: false },
    users: { page: 1, size: 10, kw: '', loaded: false }
  };

  var zhouCategoryCache = [];
  var zhouDashboardLoaded = false;
  var zhouChartCategory = null;
  var zhouChartRecent = null;

  var zhouDrawerState = { type: '', id: 0 };

  var zhouDrawer = document.getElementById('zhou_drawer');
  var zhouDrawerMask = document.getElementById('zhou_drawer_mask');
  var zhouDrawerTitle = document.getElementById('zhou_drawer_title');
  var zhouDrawerBody = document.getElementById('zhou_drawer_body');

  document.getElementById('zhou_admin_who').textContent =
    '当前账号：' + (zhouCurrentUser.nickname || zhouCurrentUser.username) + '（管理员）';

  /* ===== 三、视图切换 ===== */

  function zhouCurrentView() {
    var zhouHash = (window.location.hash || '#dashboard').replace('#', '');
    return ZHOU_VIEW_META[zhouHash] ? zhouHash : 'dashboard';
  }

  function zhouSwitchView(zhouView) {
    var zhouMeta = ZHOU_VIEW_META[zhouView];

    document.getElementById('zhou_admin_title').textContent = zhouMeta.title;
    document.getElementById('zhou_admin_subtitle').textContent = zhouMeta.subtitle;

    Array.prototype.forEach.call(document.querySelectorAll('.zhou_admin_view'), function (zhouItem) {
      zhouItem.classList.remove('zhou_is_active');
    });
    document.getElementById('zhou_view_' + zhouView).classList.add('zhou_is_active');

    Array.prototype.forEach.call(document.querySelectorAll('.zhou_admin_nav_link'), function (zhouLink) {
      zhouLink.classList.toggle('zhou_is_active', zhouLink.getAttribute('data-view') === zhouView);
    });

    if (zhouView === 'dashboard') {
      zhouLoadDashboard();
      return;
    }

    if (zhouView === 'works' && !zhouState.works.loaded) {
      zhouLoadWorks();
    } else if (zhouView === 'categories' && !zhouState.categories.loaded) {
      zhouLoadCategories();
    } else if (zhouView === 'users' && !zhouState.users.loaded) {
      zhouLoadUsers();
    }
  }

  window.addEventListener('hashchange', function () {
    zhouSwitchView(zhouCurrentView());
  });

  /* ===== 四、数据看板 ===== */

  function zhouStatCard(zhouLabel, zhouValue) {
    return (
      '<div class="zhou_stat_card"><span class="zhou_stat_label">' +
      zhouLabel +
      '</span><span class="zhou_stat_value">' +
      zhouValue +
      '</span></div>'
    );
  }

  function zhouRenderDashboard(zhouData) {
    var zhouTotals = zhouData.totals || {};

    document.getElementById('zhou_stat_grid').innerHTML =
      zhouStatCard('作品总数', Number(zhouTotals.works || 0)) +
      zhouStatCard('用户总数', Number(zhouTotals.users || 0)) +
      zhouStatCard('分类总数', Number(zhouTotals.categories || 0)) +
      zhouStatCard('评论总数', Number(zhouTotals.comments || 0)) +
      zhouStatCard('收藏总数', Number(zhouTotals.likes || 0)) +
      zhouStatCard('总浏览量', Number(zhouTotals.views || 0));

    document.getElementById('zhou_top_works').innerHTML = (zhouData.top_works || [])
      .map(function (zhouWork) {
        return (
          '<tr><td>' +
          Number(zhouWork.id) +
          '</td><td class="zhou_table_title">' +
          Zhou.escape(zhouWork.title) +
          '</td><td>' +
          Number(zhouWork.views) +
          '</td><td>' +
          Number(zhouWork.likes) +
          '</td><td><a class="zhou_link" href="detail.html?id=' +
          Number(zhouWork.id) +
          '" target="_blank" rel="noopener">查看详情</a></td></tr>'
        );
      })
      .join('');

    if (typeof echarts === 'undefined') {
      console.error('[图表] 未加载 echarts.min.js');
      Zhou.toast('图表库加载失败，数据仍可在表格中查看', 'error');
      return;
    }

    var zhouCategoryStats = zhouData.category_stats || [];
    var zhouRecentStats = zhouData.recent_stats || [];

    zhouChartCategory = zhouChartCategory || echarts.init(document.getElementById('zhou_chart_category'));
    zhouChartCategory.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: 0, textStyle: { color: '#9aabc2', fontSize: 11 } },
      color: ['#6ee7ff', '#a78bfa', '#60a5fa', '#34d399', '#f6c453', '#fb7185', '#38bdf8', '#c084fc'],
      series: [
        {
          type: 'pie',
          radius: ['38%', '64%'],
          center: ['50%', '44%'],
          itemStyle: { borderColor: '#070b16', borderWidth: 2 },
          label: { color: '#9aabc2', fontSize: 11 },
          data: zhouCategoryStats.map(function (zhouItem) {
            return { name: zhouItem.name, value: zhouItem.count };
          })
        }
      ]
    });

    zhouChartRecent = zhouChartRecent || echarts.init(document.getElementById('zhou_chart_recent'));
    zhouChartRecent.setOption({
      grid: { left: 40, right: 18, top: 26, bottom: 30 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: zhouRecentStats.map(function (zhouItem) {
          return zhouItem.date.slice(5);
        }),
        axisLine: { lineStyle: { color: 'rgba(255,255,255,.14)' } },
        axisLabel: { color: '#8395ac', fontSize: 11 }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: 'rgba(255,255,255,.06)' } },
        axisLabel: { color: '#8395ac', fontSize: 11 }
      },
      series: [
        {
          type: 'bar',
          barWidth: 18,
          itemStyle: {
            borderRadius: [6, 6, 0, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#6ee7ff' },
              { offset: 1, color: 'rgba(110,231,255,.14)' }
            ])
          },
          data: zhouRecentStats.map(function (zhouItem) {
            return zhouItem.count;
          })
        }
      ]
    });
  }

  function zhouLoadDashboard() {
    if (zhouDashboardLoaded) {
      zhouChartCategory && zhouChartCategory.resize();
      zhouChartRecent && zhouChartRecent.resize();
      return;
    }

    Zhou.get('/api/admin/stat/overview')
      .then(function (zhouData) {
        zhouDashboardLoaded = true;
        zhouRenderDashboard(zhouData);
      })
      .catch(function (zhouErr) {
        Zhou.toast('统计数据加载失败：' + zhouErr.message, 'error');
      });
  }

  /* ===== 五、表格通用渲染 ===== */

  function zhouActionButtons(zhouType, zhouId) {
    return (
      '<div class="zhou_table_actions">' +
      '<button class="zhou_btn zhou_btn_ghost zhou_btn_small" type="button" data-action="edit" data-type="' +
      zhouType +
      '" data-id="' +
      Number(zhouId) +
      '"><i class="zhou_icon zhou_icon-edit"></i> 编辑</button>' +
      '<button class="zhou_btn zhou_btn_ghost zhou_btn_small" type="button" data-action="delete" data-type="' +
      zhouType +
      '" data-id="' +
      Number(zhouId) +
      '"><i class="zhou_icon zhou_icon-trash"></i> 删除</button>' +
      '</div>'
    );
  }

  function zhouEmptyRow(zhouColspan, zhouText) {
    return '<tr><td class="zhou_table_empty_cell" colspan="' + zhouColspan + '">' + zhouText + '</td></tr>';
  }

  /* ===== 六、作品管理 ===== */

  function zhouRenderWorks() {
    var zhouStateItem = zhouState.works;
    var zhouTbody = document.getElementById('zhou_works_tbody');

    Zhou.get('/api/admin/works', { page: zhouStateItem.page, size: zhouStateItem.size, kw: zhouStateItem.kw })
      .then(function (zhouData) {
        var zhouList = zhouData.list || [];
        zhouState.works.rows = zhouList;

        if (!zhouList.length) {
          zhouTbody.innerHTML = zhouEmptyRow(8, '暂无作品数据');
        } else {
          zhouTbody.innerHTML = zhouList
            .map(function (zhouWork) {
              var zhouStatusBadge =
                Number(zhouWork.status) === 1
                  ? '<span class="zhou_badge zhou_is_ok">已发布</span>'
                  : '<span class="zhou_badge zhou_is_warn">已下架</span>';

              return (
                '<tr><td>' +
                Number(zhouWork.id) +
                '</td><td class="zhou_table_title">' +
                Zhou.escape(zhouWork.title) +
                '</td><td>' +
                Zhou.escape(zhouWork.category_name || '未分类') +
                '</td><td>' +
                zhouStatusBadge +
                '</td><td>' +
                Number(zhouWork.views || 0) +
                '</td><td>' +
                Number(zhouWork.likes || 0) +
                '</td><td>' +
                Zhou.formatDate(zhouWork.created_at) +
                '</td><td>' +
                zhouActionButtons('works', zhouWork.id) +
                '</td></tr>'
              );
            })
            .join('');
        }

        Zhou.renderPager(document.getElementById('zhou_works_pager'), {
          total: zhouData.total,
          page: zhouData.page,
          size: zhouData.size
        });
      })
      .catch(function (zhouErr) {
        zhouTbody.innerHTML = zhouEmptyRow(8, '加载失败：' + Zhou.escape(zhouErr.message));
      });
  }

  function zhouLoadWorks() {
    zhouState.works.loaded = true;
    document.getElementById('zhou_works_tbody').innerHTML = zhouEmptyRow(8, '加载中…');
    zhouRenderWorks();
  }

  /* ===== 七、分类管理 ===== */

  function zhouLoadCategoryCache() {
    return Zhou.get('/api/categories/list').then(function (zhouData) {
      zhouCategoryCache = zhouData.list || [];
      return zhouCategoryCache;
    });
  }

  function zhouRenderCategories() {
    var zhouStateItem = zhouState.categories;
    var zhouTbody = document.getElementById('zhou_categories_tbody');

    Zhou.get('/api/admin/categories', {
      page: zhouStateItem.page,
      size: zhouStateItem.size,
      kw: zhouStateItem.kw
    })
      .then(function (zhouData) {
        var zhouList = zhouData.list || [];
        zhouState.categories.rows = zhouList;

        if (!zhouList.length) {
          zhouTbody.innerHTML = zhouEmptyRow(6, '暂无分类数据');
        } else {
          zhouTbody.innerHTML = zhouList
            .map(function (zhouCategory) {
              return (
                '<tr><td>' +
                Number(zhouCategory.id) +
                '</td><td class="zhou_table_title">' +
                Zhou.escape(zhouCategory.name) +
                '</td><td>' +
                Zhou.escape(zhouCategory.description || '—') +
                '</td><td>' +
                Number(zhouCategory.sort_order || 0) +
                '</td><td>' +
                Number(zhouCategory.work_count || 0) +
                '</td><td>' +
                zhouActionButtons('categories', zhouCategory.id) +
                '</td></tr>'
              );
            })
            .join('');
        }

        Zhou.renderPager(document.getElementById('zhou_categories_pager'), {
          total: zhouData.total,
          page: zhouData.page,
          size: zhouData.size
        });
      })
      .catch(function (zhouErr) {
        zhouTbody.innerHTML = zhouEmptyRow(6, '加载失败：' + Zhou.escape(zhouErr.message));
      });
  }

  function zhouLoadCategories() {
    zhouState.categories.loaded = true;
    document.getElementById('zhou_categories_tbody').innerHTML = zhouEmptyRow(6, '加载中…');
    zhouRenderCategories();
  }

  /* ===== 八、用户管理 ===== */

  function zhouRenderUsers() {
    var zhouStateItem = zhouState.users;
    var zhouTbody = document.getElementById('zhou_users_tbody');

    Zhou.get('/api/admin/users', { page: zhouStateItem.page, size: zhouStateItem.size, kw: zhouStateItem.kw })
      .then(function (zhouData) {
        var zhouList = zhouData.list || [];
        zhouState.users.rows = zhouList;

        if (!zhouList.length) {
          zhouTbody.innerHTML = zhouEmptyRow(8, '暂无用户数据');
        } else {
          zhouTbody.innerHTML = zhouList
            .map(function (zhouUser) {
              var zhouRoleBadge =
                zhouUser.role === 'admin'
                  ? '<span class="zhou_badge zhou_is_warn">管理员</span>'
                  : '<span class="zhou_badge">普通用户</span>';
              var zhouStatusBadge =
                Number(zhouUser.status) === 1
                  ? '<span class="zhou_badge zhou_is_ok">正常</span>'
                  : '<span class="zhou_badge zhou_is_danger">禁用</span>';

              return (
                '<tr><td>' +
                Number(zhouUser.id) +
                '</td><td class="zhou_table_title">' +
                Zhou.escape(zhouUser.username) +
                '</td><td>' +
                Zhou.escape(zhouUser.nickname) +
                '</td><td>' +
                Zhou.escape(zhouUser.email || '—') +
                '</td><td>' +
                zhouRoleBadge +
                '</td><td>' +
                zhouStatusBadge +
                '</td><td>' +
                Zhou.formatDate(zhouUser.created_at) +
                '</td><td>' +
                zhouActionButtons('users', zhouUser.id) +
                '</td></tr>'
              );
            })
            .join('');
        }

        Zhou.renderPager(document.getElementById('zhou_users_pager'), {
          total: zhouData.total,
          page: zhouData.page,
          size: zhouData.size
        });
      })
      .catch(function (zhouErr) {
        zhouTbody.innerHTML = zhouEmptyRow(8, '加载失败：' + Zhou.escape(zhouErr.message));
      });
  }

  function zhouLoadUsers() {
    zhouState.users.loaded = true;
    document.getElementById('zhou_users_tbody').innerHTML = zhouEmptyRow(8, '加载中…');
    zhouRenderUsers();
  }

  /* ===== 九、抽屉表单 ===== */

  function zhouField(zhouLabel, zhouControl) {
    return (
      '<div class="zhou_form_field"><label class="zhou_form_label">' +
      zhouLabel +
      '</label>' +
      zhouControl +
      '</div>'
    );
  }

  function zhouCategoryOptions(zhouSelectedId) {
    return zhouCategoryCache
      .map(function (zhouCategory) {
        return (
          '<option value="' +
          Number(zhouCategory.id) +
          '"' +
          (Number(zhouCategory.id) === Number(zhouSelectedId) ? ' selected' : '') +
          '>' +
          Zhou.escape(zhouCategory.name) +
          '</option>'
        );
      })
      .join('');
  }

  function zhouWorkFormHtml(zhouWork) {
    var zhouItem = zhouWork || {};

    return (
      '<form class="zhou_form" id="zhou_drawer_form" novalidate>' +
      zhouField(
        '作品标题',
        '<input class="zhou_input" name="title" maxlength="120" value="' + Zhou.escape(zhouItem.title || '') + '" />'
      ) +
      zhouField(
        '作品摘要',
        '<textarea class="zhou_input zhou_textarea" name="summary" maxlength="255">' +
          Zhou.escape(zhouItem.summary || '') +
          '</textarea>'
      ) +
      '<div class="zhou_form_row">' +
      zhouField(
        '所属分类',
        '<select class="zhou_select" name="category_id">' +
          '<option value="">请选择分类</option>' +
          zhouCategoryOptions(zhouItem.category_id) +
          '</select>'
      ) +
      zhouField(
        '状态',
        '<select class="zhou_select" name="status">' +
          '<option value="1"' +
          (Number(zhouItem.status) === 0 ? '' : ' selected') +
          '>发布</option>' +
          '<option value="0"' +
          (Number(zhouItem.status) === 0 ? ' selected' : '') +
          '>下架</option>' +
          '</select>'
      ) +
      '</div>' +
      '<div class="zhou_form_row">' +
      zhouField(
        '技术栈',
        '<input class="zhou_input" name="tech_stack" placeholder="HTML,CSS,JavaScript" value="' +
          Zhou.escape(zhouItem.tech_stack || '') +
          '" />'
      ) +
      zhouField(
        '标签',
        '<input class="zhou_input" name="tags" placeholder="标签1,标签2" value="' +
          Zhou.escape(zhouItem.tags || '') +
          '" />'
      ) +
      '</div>' +
      zhouField(
        '封面路径',
        '<input class="zhou_input" name="cover" placeholder="images/zhou_work_1.svg" value="' +
          Zhou.escape(zhouItem.cover || '') +
          '" />'
      ) +
      '<div class="zhou_form_row">' +
      zhouField(
        '演示链接',
        '<input class="zhou_input" name="demo_url" value="' + Zhou.escape(zhouItem.demo_url || '') + '" />'
      ) +
      zhouField(
        '仓库链接',
        '<input class="zhou_input" name="repo_url" value="' + Zhou.escape(zhouItem.repo_url || '') + '" />'
      ) +
      '</div>' +
      zhouField(
        '正文',
        '<textarea class="zhou_input zhou_textarea" name="content">' + Zhou.escape(zhouItem.content || '') + '</textarea>'
      ) +
      '<span class="zhou_form_error" id="zhou_drawer_error"></span>' +
      '</form>'
    );
  }

  function zhouCategoryFormHtml(zhouCategory) {
    var zhouItem = zhouCategory || {};

    return (
      '<form class="zhou_form" id="zhou_drawer_form" novalidate>' +
      zhouField(
        '分类名称',
        '<input class="zhou_input" name="name" maxlength="32" value="' + Zhou.escape(zhouItem.name || '') + '" />'
      ) +
      zhouField(
        '分类说明',
        '<textarea class="zhou_input zhou_textarea" name="description" maxlength="255">' +
          Zhou.escape(zhouItem.description || '') +
          '</textarea>'
      ) +
      zhouField(
        '排序（数字越小越靠前）',
        '<input class="zhou_input" name="sort_order" type="number" min="0" value="' +
          Number(zhouItem.sort_order || 0) +
          '" />'
      ) +
      '<span class="zhou_form_error" id="zhou_drawer_error"></span>' +
      '</form>'
    );
  }

  function zhouUserFormHtml(zhouUser) {
    var zhouItem = zhouUser || {};
    var zhouIsEdit = Boolean(zhouUser);

    return (
      '<form class="zhou_form" id="zhou_drawer_form" novalidate>' +
      zhouField(
        '用户名',
        '<input class="zhou_input" name="username" maxlength="16" value="' +
          Zhou.escape(zhouItem.username || '') +
          '"' +
          (zhouIsEdit ? ' readonly' : '') +
          ' />'
      ) +
      zhouField(
        zhouIsEdit ? '重置密码（留空则不修改）' : '密码',
        '<input class="zhou_input" name="password" type="password" autocomplete="new-password" placeholder="6-32 位" />'
      ) +
      '<div class="zhou_form_row">' +
      zhouField(
        '昵称',
        '<input class="zhou_input" name="nickname" maxlength="32" value="' +
          Zhou.escape(zhouItem.nickname || '') +
          '" />'
      ) +
      zhouField('邮箱', '<input class="zhou_input" name="email" value="' + Zhou.escape(zhouItem.email || '') + '" />') +
      '</div>' +
      '<div class="zhou_form_row">' +
      zhouField(
        '角色',
        '<select class="zhou_select" name="role">' +
          '<option value="user"' +
          (zhouItem.role === 'admin' ? '' : ' selected') +
          '>普通用户</option>' +
          '<option value="admin"' +
          (zhouItem.role === 'admin' ? ' selected' : '') +
          '>管理员</option>' +
          '</select>'
      ) +
      zhouField(
        '状态',
        '<select class="zhou_select" name="status">' +
          '<option value="1"' +
          (Number(zhouItem.status) === 0 ? '' : ' selected') +
          '>正常</option>' +
          '<option value="0"' +
          (Number(zhouItem.status) === 0 ? ' selected' : '') +
          '>禁用</option>' +
          '</select>'
      ) +
      '</div>' +
      '<span class="zhou_form_error" id="zhou_drawer_error"></span>' +
      '</form>'
    );
  }

  function zhouOpenDrawer(zhouType, zhouItem) {
    zhouDrawerState.type = zhouType;
    zhouDrawerState.id = zhouItem ? Number(zhouItem.id) : 0;

    var zhouIsEdit = Boolean(zhouItem);
    var zhouLabel = { works: '作品', categories: '分类', users: '用户' }[zhouType];

    zhouDrawerTitle.textContent = (zhouIsEdit ? '编辑' : '新增') + zhouLabel;

    if (zhouType === 'works') {
      zhouDrawerBody.innerHTML = zhouWorkFormHtml(zhouItem);
    } else if (zhouType === 'categories') {
      zhouDrawerBody.innerHTML = zhouCategoryFormHtml(zhouItem);
    } else {
      zhouDrawerBody.innerHTML = zhouUserFormHtml(zhouItem);
    }

    zhouDrawer.classList.add('zhou_is_open');
    zhouDrawerMask.classList.add('zhou_is_open');
  }

  function zhouCloseDrawer() {
    zhouDrawer.classList.remove('zhou_is_open');
    zhouDrawerMask.classList.remove('zhou_is_open');
    zhouDrawerState.type = '';
    zhouDrawerState.id = 0;
  }

  /**
   * 收集抽屉表单数据
   */
  function zhouReadForm() {
    var zhouForm = document.getElementById('zhou_drawer_form');
    var zhouData = {};

    Array.prototype.forEach.call(zhouForm.elements, function (zhouEl) {
      if (!zhouEl.name) {
        return;
      }
      zhouData[zhouEl.name] = zhouEl.value.trim();
    });

    return zhouData;
  }

  function zhouReloadCurrent() {
    if (zhouDrawerState.type === 'works') {
      zhouRenderWorks();
    } else if (zhouDrawerState.type === 'categories') {
      zhouRenderCategories();
    } else if (zhouDrawerState.type === 'users') {
      zhouRenderUsers();
    }
  }

  function zhouSubmitDrawer() {
    var zhouForm = document.getElementById('zhou_drawer_form');
    var zhouError = document.getElementById('zhou_drawer_error');
    var zhouData = zhouReadForm();
    var zhouType = zhouDrawerState.type;
    var zhouIsEdit = zhouDrawerState.id > 0;
    var zhouSaveBtn = document.getElementById('zhou_drawer_save');
    var zhouUrl = '/api/admin/' + zhouType + (zhouIsEdit ? '/' + zhouDrawerState.id : '');
    var zhouMethod = zhouIsEdit ? 'PUT' : 'POST';

    zhouError.textContent = '';

    // 基础校验
    if (zhouType === 'works') {
      if (!zhouData.title) {
        zhouError.textContent = '请填写作品标题';
        return;
      }
      if (!zhouData.category_id) {
        zhouError.textContent = '请选择所属分类';
        return;
      }
      zhouData.category_id = Number(zhouData.category_id);
      zhouData.status = Number(zhouData.status);
    } else if (zhouType === 'categories') {
      if (!zhouData.name) {
        zhouError.textContent = '请填写分类名称';
        return;
      }
      zhouData.sort_order = Number(zhouData.sort_order) || 0;
    } else {
      if (!zhouIsEdit && !zhouData.username) {
        zhouError.textContent = '请填写用户名';
        return;
      }
      if (!zhouIsEdit && zhouData.password.length < 6) {
        zhouError.textContent = '密码长度需为 6-32 位';
        return;
      }
      if (zhouIsEdit) {
        delete zhouData.username;
        if (!zhouData.password) {
          delete zhouData.password;
        }
      }
      zhouData.status = Number(zhouData.status);
    }

    zhouSaveBtn.disabled = true;
    zhouSaveBtn.textContent = '保存中…';

    Zhou.request(zhouUrl, { method: zhouMethod, body: zhouData })
      .then(function () {
        Zhou.toast((zhouIsEdit ? '修改' : '新增') + '成功', 'ok');

        if (!zhouIsEdit) {
          if (zhouType === 'works') {
            zhouState.works.page = 1;
          } else if (zhouType === 'categories') {
            zhouState.categories.page = 1;
            zhouLoadCategoryCache();
          } else {
            zhouState.users.page = 1;
          }
        }

        if (zhouType === 'categories') {
          zhouLoadCategoryCache();
        }

        zhouReloadCurrent();
        zhouCloseDrawer();
      })
      .catch(function (zhouErr) {
        zhouError.textContent = zhouErr.message;
        Zhou.toast('保存失败：' + zhouErr.message, 'error');
      })
      .finally(function () {
        zhouSaveBtn.disabled = false;
        zhouSaveBtn.textContent = '保存';
      });
  }

  /* ===== 十、事件绑定 ===== */

  // 抽屉开关
  zhouDrawerMask.addEventListener('click', zhouCloseDrawer);
  document.getElementById('zhou_drawer_close').addEventListener('click', zhouCloseDrawer);
  document.getElementById('zhou_drawer_cancel').addEventListener('click', zhouCloseDrawer);
  document.getElementById('zhou_drawer_save').addEventListener('click', zhouSubmitDrawer);

  // 新增按钮
  document.getElementById('zhou_works_create').addEventListener('click', function () {
    zhouLoadCategoryCache().then(function () {
      zhouOpenDrawer('works', null);
    });
  });

  document.getElementById('zhou_categories_create').addEventListener('click', function () {
    zhouOpenDrawer('categories', null);
  });

  document.getElementById('zhou_users_create').addEventListener('click', function () {
    zhouOpenDrawer('users', null);
  });

  // 表格操作：编辑 / 删除（事件委托）
  document.querySelector('.zhou_admin_content').addEventListener('click', function (zhouEvent) {
    var zhouBtn = zhouEvent.target.closest('[data-action]');
    if (!zhouBtn) {
      return;
    }

    var zhouType = zhouBtn.getAttribute('data-type');
    var zhouAction = zhouBtn.getAttribute('data-action');
    var zhouId = Number(zhouBtn.getAttribute('data-id'));

    if (zhouAction === 'edit') {
      var zhouRows = zhouState[zhouType].rows || [];
      var zhouItem = zhouRows.filter(function (zhouRow) {
        return Number(zhouRow.id) === zhouId;
      })[0];

      if (!zhouItem) {
        Zhou.toast('未找到该记录，请刷新列表后重试', 'error');
        return;
      }

      if (zhouType === 'works') {
        zhouLoadCategoryCache().then(function () {
          zhouOpenDrawer('works', zhouItem);
        });
        return;
      }

      zhouOpenDrawer(zhouType, zhouItem);
      return;
    }

    // 删除
    if (!window.confirm('确认删除这条记录吗？删除后不可恢复。')) {
      return;
    }

    Zhou.request('/api/admin/' + zhouType + '/' + zhouId, { method: 'DELETE' })
      .then(function () {
        Zhou.toast('删除成功', 'ok');
        if (zhouType === 'works') {
          zhouRenderWorks();
        } else if (zhouType === 'categories') {
          zhouRenderCategories();
          zhouLoadCategoryCache();
        } else {
          zhouRenderUsers();
        }
      })
      .catch(function (zhouErr) {
        Zhou.toast('删除失败：' + zhouErr.message, 'error');
      });
  });

  // 搜索
  document.getElementById('zhou_works_search').addEventListener('submit', function (zhouEvent) {
    zhouEvent.preventDefault();
    zhouState.works.kw = document.getElementById('zhou_works_kw').value.trim();
    zhouState.works.page = 1;
    zhouRenderWorks();
  });

  document.getElementById('zhou_categories_search').addEventListener('submit', function (zhouEvent) {
    zhouEvent.preventDefault();
    zhouState.categories.kw = document.getElementById('zhou_categories_kw').value.trim();
    zhouState.categories.page = 1;
    zhouRenderCategories();
  });

  document.getElementById('zhou_users_search').addEventListener('submit', function (zhouEvent) {
    zhouEvent.preventDefault();
    zhouState.users.kw = document.getElementById('zhou_users_kw').value.trim();
    zhouState.users.page = 1;
    zhouRenderUsers();
  });

  // 分页
  function zhouBindPager(zhouPagerId, zhouStateKey, zhouRender) {
    document.getElementById(zhouPagerId).addEventListener('click', function (zhouEvent) {
      var zhouBtn = zhouEvent.target.closest('.zhou_pager_btn');
      if (!zhouBtn || zhouBtn.disabled) {
        return;
      }

      var zhouTarget = Number(zhouBtn.getAttribute('data-page'));
      if (zhouTarget < 1 || zhouTarget === zhouState[zhouStateKey].page) {
        return;
      }

      zhouState[zhouStateKey].page = zhouTarget;
      zhouRender();
    });
  }

  zhouBindPager('zhou_works_pager', 'works', zhouRenderWorks);
  zhouBindPager('zhou_categories_pager', 'categories', zhouRenderCategories);
  zhouBindPager('zhou_users_pager', 'users', zhouRenderUsers);

  // 图表随窗口变化重绘
  window.addEventListener('resize', function () {
    zhouChartCategory && zhouChartCategory.resize();
    zhouChartRecent && zhouChartRecent.resize();
  });

  /* ===== 十一、初始化 ===== */

  zhouSwitchView(zhouCurrentView());
})();
