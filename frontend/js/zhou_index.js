/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页脚本，负责 canvas 粒子网络背景动画与后端服务状态检测
 */

(function () {
  'use strict';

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
   * 启动动画；若系统开启"减少动态效果"则只绘制静态一帧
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

  /**
   * 检测后端 /api/health 接口，并把结果输出到控制台
   */
  function zhouCheckServer() {
    var zhouStatusEl = document.getElementById('zhou_status');
    var zhouStatusText = zhouStatusEl.querySelector('.zhou_status_text');

    fetch('/api/health')
      .then(function (zhouRes) {
        return zhouRes.json();
      })
      .then(function (zhouData) {
        console.log('[后端服务状态]', zhouData);

        if (zhouData.code === 0) {
          zhouStatusEl.classList.add('is_ok');
          zhouStatusText.textContent =
            '后端服务正常 · 数据库' + (zhouData.data.database === 'connected' ? '已连接' : '未连接');
        } else {
          zhouStatusEl.classList.add('is_error');
          zhouStatusText.textContent = '后端返回异常：' + zhouData.msg;
          console.error('[后端返回异常]', zhouData);
        }
      })
      .catch(function (zhouErr) {
        zhouStatusEl.classList.add('is_error');
        zhouStatusText.textContent = '后端服务未连接';
        console.error('[后端服务请求失败]', zhouErr);
      });
  }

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
})();
