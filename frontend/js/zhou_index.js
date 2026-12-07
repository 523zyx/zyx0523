/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页脚本，负责 canvas 粒子背景动画、后端状态检测、推荐作品轮播、分类筛选与最新作品渲染、技能条动画
 */

(function () {
  'use strict';

  var ZHOU_CAROUSEL_INTERVAL = 4500;
  var ZHOU_WORK_PAGE_SIZE = 6;

  var zhouCarouselList = [];
  var zhouCarouselIndex = 0;
  var zhouCarouselTimer = null;

  /* ===== 一、canvas 粒子网络背景 ===== */

  var zhouCanvas = document.getElementById('zhou_canvas');
  var zhouCtx = zhouCanvas.getContext('2d');
  var zhouReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var zhouWidth = 0;
  var zhouHeight = 0;
  var zhouDpr = 1;
  var zhouPoints = [];
  var zhouMouse = { x: -9999, y: -9999 };
  var zhouRafId = null;

  var ZHOU_LINK_DISTANCE = 132;
  var ZHOU_MOUSE_DISTANCE = 168;

  /**
   * 按容器尺寸与像素比重置画布并重新生成粒子
   */
  function zhouResize() {
    zhouDpr = Math.min(window.devicePixelRatio || 1, 2);
    zhouWidth = window.innerWidth;
    zhouHeight = window.innerHeight;

    zhouCanvas.width = Math.floor(zhouWidth * zhouDpr);
    zhouCanvas.height = Math.floor(zhouHeight * zhouDpr);
    zhouCtx.setTransform(zhouDpr, 0, 0, zhouDpr, 0, 0);

    zhouCreatePoints();
  }

  /**
   * 依据屏幕面积生成粒子，数量保持适中以保证性能
   */
  function zhouCreatePoints() {
    var zhouCount = Math.round((zhouWidth * zhouHeight) / 15000);
    zhouCount = Math.max(36, Math.min(zhouCount, 110));

    zhouPoints = [];
    for (var zhouI = 0; zhouI < zhouCount; zhouI++) {
      zhouPoints.push({
        x: Math.random() * zhouWidth,
        y: Math.random() * zhouHeight,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: Math.random() * 1.6 + 0.9
      });
    }
  }

  /**
   * 单个动画帧：移动粒子、绘制粒子与连线
   */
  function zhouDrawFrame() {
    zhouCtx.clearRect(0, 0, zhouWidth, zhouHeight);

    for (var zhouI = 0; zhouI < zhouPoints.length; zhouI++) {
      var zhouP = zhouPoints[zhouI];

      zhouP.x += zhouP.vx;
      zhouP.y += zhouP.vy;

      // 边界反弹
      if (zhouP.x < 0 || zhouP.x > zhouWidth) zhouP.vx *= -1;
      if (zhouP.y < 0 || zhouP.y > zhouHeight) zhouP.vy *= -1;

      zhouCtx.beginPath();
      zhouCtx.arc(zhouP.x, zhouP.y, zhouP.r, 0, Math.PI * 2);
      zhouCtx.fillStyle = 'rgba(150, 214, 255, 0.72)';
      zhouCtx.fill();
    }

    // 粒子之间的连线
    for (var zhouA = 0; zhouA < zhouPoints.length; zhouA++) {
      for (var zhouB = zhouA + 1; zhouB < zhouPoints.length; zhouB++) {
        var zhouDx = zhouPoints[zhouA].x - zhouPoints[zhouB].x;
        var zhouDy = zhouPoints[zhouA].y - zhouPoints[zhouB].y;
        var zhouDist = Math.sqrt(zhouDx * zhouDx + zhouDy * zhouDy);

        if (zhouDist < ZHOU_LINK_DISTANCE) {
          zhouCtx.beginPath();
          zhouCtx.moveTo(zhouPoints[zhouA].x, zhouPoints[zhouA].y);
          zhouCtx.lineTo(zhouPoints[zhouB].x, zhouPoints[zhouB].y);
          zhouCtx.strokeStyle = 'rgba(120, 170, 255, ' + (1 - zhouDist / ZHOU_LINK_DISTANCE) * 0.34 + ')';
          zhouCtx.lineWidth = 1;
          zhouCtx.stroke();
        }
      }
    }

    // 鼠标附近的粒子与指针连线
    for (var zhouC = 0; zhouC < zhouPoints.length; zhouC++) {
      var zhouQ = zhouPoints[zhouC];
      var zhouMx = zhouQ.x - zhouMouse.x;
      var zhouMy = zhouQ.y - zhouMouse.y;
      var zhouMdist = Math.sqrt(zhouMx * zhouMx + zhouMy * zhouMy);

      if (zhouMdist < ZHOU_MOUSE_DISTANCE) {
        zhouCtx.beginPath();
        zhouCtx.arc(zhouQ.x, zhouQ.y, zhouQ.r + 0.8, 0, Math.PI * 2);
        zhouCtx.fillStyle = 'rgba(167, 139, 250, 0.9)';
        zhouCtx.fill();

        zhouCtx.beginPath();
        zhouCtx.moveTo(zhouQ.x, zhouQ.y);
        zhouCtx.lineTo(zhouMouse.x, zhouMouse.y);
        zhouCtx.strokeStyle = 'rgba(167, 139, 250, ' + (1 - zhouMdist / ZHOU_MOUSE_DISTANCE) * 0.5 + ')';
        zhouCtx.lineWidth = 1;
        zhouCtx.stroke();
      }
    }

    zhouRafId = window.requestAnimationFrame(zhouDrawFrame);
  }

  /**
   * 启动动画；若系统开启“减少动态效果”则只绘制静态一帧
   */
  function zhouStartAnimation() {
    if (zhouRafId !== null) {
      window.cancelAnimationFrame(zhouRafId);
      zhouRafId = null;
    }

    if (zhouReduceMotion) {
      zhouCtx.clearRect(0, 0, zhouWidth, zhouHeight);
      return;
    }

    zhouRafId = window.requestAnimationFrame(zhouDrawFrame);
  }

  /* ===== 二、后端服务状态检测 ===== */

  function zhouCheckServer() {
    var zhouStatusEl = document.getElementById('zhou_status');
    var zhouStatusText = zhouStatusEl.querySelector('.zhou_status_text');

    Zhou.get('/api/health')
      .then(function (zhouData) {
        zhouStatusEl.classList.add('zhou_is_ok');
        zhouStatusText.textContent =
          '后端服务正常 · 数据库' + (zhouData.database === 'connected' ? '已连接' : '未连接');
      })
      .catch(function (zhouErr) {
        zhouStatusEl.classList.add('zhou_is_error');
        zhouStatusText.textContent = '后端服务未连接';
        console.error('[后端服务请求失败]', zhouErr);
      });
  }

  /* ===== 三、最新作品与分类筛选 ===== */

  function zhouLoadWorks(zhouCategoryId) {
    var zhouGrid = document.getElementById('zhou_work_grid');
    var zhouEmpty = document.getElementById('zhou_work_empty');
    var zhouSkeleton = '';

    for (var zhouI = 0; zhouI < 3; zhouI++) {
      zhouSkeleton += '<div class="zhou_skeleton zhou_skeleton_card"></div>';
    }

    zhouGrid.innerHTML = zhouSkeleton;
    zhouEmpty.hidden = true;

    Zhou.get('/api/works/list', {
      page: 1,
      size: ZHOU_WORK_PAGE_SIZE,
      category: zhouCategoryId || 0
    })
      .then(function (zhouData) {
        var zhouList = zhouData.list || [];

        if (!zhouList.length) {
          zhouGrid.innerHTML = '';
          zhouEmpty.hidden = false;
          return;
        }

        zhouGrid.innerHTML = zhouList
          .map(function (zhouWork) {
            return Zhou.workCard(zhouWork);
          })
          .join('');
      })
      .catch(function (zhouErr) {
        zhouGrid.innerHTML = '';
        zhouEmpty.hidden = false;
        Zhou.toast('作品加载失败：' + zhouErr.message, 'error');
      });
  }

  function zhouLoadCategories() {
    var zhouTabs = document.getElementById('zhou_category_tabs');

    Zhou.get('/api/categories/list')
      .then(function (zhouData) {
        var zhouList = zhouData.list || [];
        var zhouHtml = '<button class="zhou_tab zhou_is_active" type="button" data-id="0">全部</button>';

        zhouList.forEach(function (zhouItem) {
          zhouHtml +=
            '<button class="zhou_tab" type="button" data-id="' +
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
      });

    // 事件委托：分类切换
    zhouTabs.addEventListener('click', function (zhouEvent) {
      var zhouBtn = zhouEvent.target.closest('.zhou_tab');
      if (!zhouBtn) {
        return;
      }

      Array.prototype.forEach.call(zhouTabs.querySelectorAll('.zhou_tab'), function (zhouItem) {
        zhouItem.classList.remove('zhou_is_active');
      });
      zhouBtn.classList.add('zhou_is_active');

      zhouLoadWorks(Number(zhouBtn.getAttribute('data-id')));
    });
  }

  /* ===== 五、推荐作品轮播 ===== */

  function zhouGoSlide(zhouIndex) {
    var zhouTrack = document.getElementById('zhou_carousel_track');
    var zhouDots = document.getElementById('zhou_dots');
    var zhouTotal = zhouCarouselList.length;

    if (!zhouTotal) {
      return;
    }

    zhouCarouselIndex = (zhouIndex + zhouTotal) % zhouTotal;
    zhouTrack.style.transform = 'translateX(-' + zhouCarouselIndex * 100 + '%)';

    Array.prototype.forEach.call(zhouDots.children, function (zhouDot, zhouI) {
      zhouDot.classList.toggle('zhou_is_active', zhouI === zhouCarouselIndex);
    });
  }

  function zhouStopCarousel() {
    if (zhouCarouselTimer !== null) {
      window.clearInterval(zhouCarouselTimer);
      zhouCarouselTimer = null;
    }
  }

  function zhouStartCarousel() {
    zhouStopCarousel();

    if (zhouReduceMotion || zhouCarouselList.length < 2) {
      return;
    }

    zhouCarouselTimer = window.setInterval(function () {
      zhouGoSlide(zhouCarouselIndex + 1);
    }, ZHOU_CAROUSEL_INTERVAL);
  }

  function zhouLoadCarousel() {
    var zhouTrack = document.getElementById('zhou_carousel_track');
    var zhouDots = document.getElementById('zhou_dots');
    var zhouCarousel = document.getElementById('zhou_carousel');

    Zhou.get('/api/works/list', { page: 1, size: 5 })
      .then(function (zhouData) {
        zhouCarouselList = zhouData.list || [];

        if (!zhouCarouselList.length) {
          zhouCarousel.hidden = true;
          return;
        }

        zhouTrack.innerHTML = zhouCarouselList
          .map(function (zhouWork) {
            return (
              '<a class="zhou_slide" href="detail.html?id=' +
              Number(zhouWork.id) +
              '">' +
              '<div class="zhou_slide_cover">' +
              '<img src="' +
              Zhou.escape(zhouWork.cover || 'images/zhou_work_1.svg') +
              '" alt="' +
              Zhou.escape(zhouWork.title) +
              '" />' +
              '</div>' +
              '<div class="zhou_slide_body">' +
              '<span class="zhou_tag">' +
              Zhou.escape(zhouWork.category_name || '未分类') +
              '</span>' +
              '<h3 class="zhou_slide_title">' +
              Zhou.escape(zhouWork.title) +
              '</h3>' +
              '<p class="zhou_slide_desc">' +
              Zhou.escape(zhouWork.summary) +
              '</p>' +
              '<div class="zhou_slide_meta">' +
              '<span><i class="zhou_icon zhou_icon-heart"></i> ' +
              Number(zhouWork.likes || 0) +
              '</span>' +
              '<span>' +
              Zhou.formatDate(zhouWork.created_at).slice(0, 10) +
              '</span>' +
              '</div>' +
              '</div></a>'
            );
          })
          .join('');

        zhouDots.innerHTML = zhouCarouselList
          .map(function (zhouWork, zhouI) {
            return (
              '<button class="zhou_dot' +
              (zhouI === 0 ? ' zhou_is_active' : '') +
              '" type="button" data-index="' +
              zhouI +
              '" aria-label="第 ' +
              (zhouI + 1) +
              ' 张"></button>'
            );
          })
          .join('');

        zhouGoSlide(0);
        zhouStartCarousel();
      })
      .catch(function (zhouErr) {
        zhouCarousel.hidden = true;
        console.error('[轮播加载失败]', zhouErr);
      });

    // 左右箭头
    document.getElementById('zhou_carousel_prev').addEventListener('click', function () {
      zhouGoSlide(zhouCarouselIndex - 1);
    });

    document.getElementById('zhou_carousel_next').addEventListener('click', function () {
      zhouGoSlide(zhouCarouselIndex + 1);
    });

    // 指示点
    zhouDots.addEventListener('click', function (zhouEvent) {
      var zhouDot = zhouEvent.target.closest('.zhou_dot');
      if (!zhouDot) {
        return;
      }
      zhouGoSlide(Number(zhouDot.getAttribute('data-index')));
      zhouStartCarousel();
    });

    // 悬停暂停自动播放
    zhouCarousel.addEventListener('mouseenter', zhouStopCarousel);
    zhouCarousel.addEventListener('mouseleave', zhouStartCarousel);
  }

  /* ===== 六、技能条动画 ===== */

  function zhouInitSkills() {
    var zhouBars = document.querySelectorAll('[data-zhou-skill]');

    window.setTimeout(function () {
      Array.prototype.forEach.call(zhouBars, function (zhouBar) {
        zhouBar.style.width = zhouBar.getAttribute('data-zhou-skill') + '%';
      });
    }, 260);
  }

  /* ===== 七、初始化 ===== */

  window.addEventListener('resize', function () {
    zhouResize();
    zhouStartAnimation();
  });

  window.addEventListener('mousemove', function (zhouEvent) {
    zhouMouse.x = zhouEvent.clientX;
    zhouMouse.y = zhouEvent.clientY;
  });

  window.addEventListener('mouseout', function () {
    zhouMouse.x = -9999;
    zhouMouse.y = -9999;
  });

  zhouResize();
  zhouStartAnimation();
  zhouCheckServer();
  zhouLoadCarousel();
  zhouLoadCategories();
  zhouLoadWorks(0);
  zhouInitSkills();
})();
