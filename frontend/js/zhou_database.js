/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接页面脚本，提交用户名与密码到 /api/database/connect 并展示成功或错误提示
 */

(function () {
  'use strict';

  var zhouForm = document.getElementById('zhou_db_form');
  var zhouUserInput = document.getElementById('zhou_username');
  var zhouPwdInput = document.getElementById('zhou_password');
  var zhouSubmitBtn = document.getElementById('zhou_submit');
  var zhouResultBox = document.getElementById('zhou_db_result');

  /**
   * 渲染提示结果
   * @param {boolean} zhouOk 是否成功
   * @param {string} zhouMsg 主提示信息
   * @param {Array<{label: string, value: string}>} zhouDetails 详情列表
   */
  function zhouRenderResult(zhouOk, zhouMsg, zhouDetails) {
    zhouResultBox.innerHTML = '';
    zhouResultBox.className = 'zhou_result ' + (zhouOk ? 'zhou_is_ok' : 'zhou_is_error');
    zhouResultBox.hidden = false;

    var zhouTitle = document.createElement('p');
    zhouTitle.className = 'zhou_result_title';
    zhouTitle.textContent = (zhouOk ? '✓ ' : '✕ ') + zhouMsg;
    zhouResultBox.appendChild(zhouTitle);

    if (zhouDetails && zhouDetails.length > 0) {
      var zhouList = document.createElement('dl');
      zhouList.className = 'zhou_result_list';

      zhouDetails.forEach(function (zhouItem) {
        var zhouDt = document.createElement('dt');
        zhouDt.textContent = zhouItem.label;

        var zhouDd = document.createElement('dd');
        zhouDd.textContent = zhouItem.value;

        zhouList.appendChild(zhouDt);
        zhouList.appendChild(zhouDd);
      });

      zhouResultBox.appendChild(zhouList);
    }
  }

  /**
   * 提交连接请求
   * @param {Event} zhouEvent 表单提交事件
   */
  function zhouHandleSubmit(zhouEvent) {
    zhouEvent.preventDefault();

    var zhouUserName = zhouUserInput.value.trim();
    var zhouPassword = zhouPwdInput.value;

    if (!zhouUserName || !zhouPassword) {
      zhouRenderResult(false, '用户名和密码不能为空', null);
      console.error('[表单校验失败] 用户名或密码为空');
      return;
    }

    zhouSubmitBtn.disabled = true;
    zhouSubmitBtn.textContent = '连接中…';
    zhouResultBox.hidden = true;

    fetch('/api/database/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: zhouUserName, password: zhouPassword })
    })
      .then(function (zhouRes) {
        return zhouRes.json();
      })
      .then(function (zhouData) {
        console.log('[数据库连接结果]', zhouData);

        if (zhouData.code === 0) {
          zhouRenderResult(true, zhouData.msg, [
            { label: '用户名', value: zhouData.data.user },
            { label: '主机', value: zhouData.data.host + ':' + zhouData.data.port },
            { label: '数据库', value: zhouData.data.database },
            { label: 'MySQL 版本', value: zhouData.data.version },
            { label: '连接时间', value: zhouData.data.time }
          ]);
        } else {
          zhouRenderResult(false, zhouData.msg, null);
          console.error('[数据库连接失败]', zhouData);
        }
      })
      .catch(function (zhouErr) {
        zhouRenderResult(false, '请求后端服务失败，请确认服务已启动', null);
        console.error('[数据库连接请求异常]', zhouErr);
      })
      .finally(function () {
        zhouSubmitBtn.disabled = false;
        zhouSubmitBtn.textContent = '连接数据库';
      });
  }

  zhouForm.addEventListener('submit', zhouHandleSubmit);
})();
