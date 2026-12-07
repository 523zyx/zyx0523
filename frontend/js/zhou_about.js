/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：关于页脚本，负责滚动进入视口的渐显动画与技能条进场动画
 */

(function () {
  'use strict';

  var zhouReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * 技能条：进入视口后从 0 过渡到目标宽度
   */
  function zhouFillSkill(zhouItem) {
    var zhouBars = zhouItem.querySelectorAll('[data-zhou-skill]');
    Array.prototype.forEach.call(zhouBars, function (zhouBar) {
      zhouBar.style.width = zhouBar.getAttribute('data-zhou-skill') + '%';
    });
  }

  var zhouReveals = document.querySelectorAll('.zhou_reveal');

  if (zhouReduceMotion || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(zhouReveals, function (zhouItem) {
      zhouItem.classList.add('zhou_is_visible');
      zhouFillSkill(zhouItem);
    });
    return;
  }

  var zhouObserver = new IntersectionObserver(
    function (zhouEntries) {
      zhouEntries.forEach(function (zhouEntry) {
        if (!zhouEntry.isIntersecting) {
          return;
        }

        zhouEntry.target.classList.add('zhou_is_visible');
        zhouFillSkill(zhouEntry.target);
        zhouObserver.unobserve(zhouEntry.target);

        var zhouHead = zhouEntry.target.querySelector('.zhou_section_title');
        console.log('[渐显动画] 区块已显示', zhouHead ? zhouHead.textContent : '');
      });
    },
    { threshold: 0.18 }
  );

  Array.prototype.forEach.call(zhouReveals, function (zhouItem) {
    zhouObserver.observe(zhouItem);
  });
})();
