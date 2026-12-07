/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：站内助手脚本，负责对话渲染、快捷问题、加载态、请求与响应控制台输出、失败提示
 */

(function () {
  'use strict';

  var ZHOU_HISTORY_LIMIT = 6;

  var zhouMessagesBox = document.getElementById('zhou_chat_messages');
  var zhouForm = document.getElementById('zhou_chat_form');
  var zhouInput = document.getElementById('zhou_chat_input');
  var zhouSendBtn = document.getElementById('zhou_chat_send');
  var zhouQuickBox = document.getElementById('zhou_chat_quick');

  var zhouHistory = [];
  var zhouBusy = false;

  function zhouScrollBottom() {
    zhouMessagesBox.scrollTop = zhouMessagesBox.scrollHeight;
  }

  /**
   * 追加一条消息气泡
   * @param {string} zhouRole user / assistant
   * @param {string} zhouText 内容
   * @param {string} zhouSource api / local
   */
  function zhouAppendMessage(zhouRole, zhouText, zhouSource) {
    var zhouWrap = document.createElement('div');
    zhouWrap.className = 'zhou_msg ' + (zhouRole === 'user' ? 'zhou_is_user' : 'zhou_is_bot');

    var zhouAvatar = document.createElement('span');
    zhouAvatar.className = 'zhou_msg_avatar';
    zhouAvatar.textContent = zhouRole === 'user' ? '我' : 'AI';

    var zhouBubble = document.createElement('div');
    zhouBubble.className = 'zhou_msg_bubble';

    var zhouTextEl = document.createElement('p');
    zhouTextEl.className = 'zhou_msg_text';
    zhouTextEl.textContent = zhouText;
    zhouBubble.appendChild(zhouTextEl);

    if (zhouSource === 'local') {
      var zhouSourceEl = document.createElement('span');
      zhouSourceEl.className = 'zhou_msg_source';
      zhouSourceEl.textContent = '本地知识库回答（未配置大模型密钥或调用失败）';
      zhouBubble.appendChild(zhouSourceEl);
    } else if (zhouSource === 'api') {
      var zhouApiEl = document.createElement('span');
      zhouApiEl.className = 'zhou_msg_source';
      zhouApiEl.textContent = '由大模型生成';
      zhouBubble.appendChild(zhouApiEl);
    }

    zhouWrap.appendChild(zhouAvatar);
    zhouWrap.appendChild(zhouBubble);
    zhouMessagesBox.appendChild(zhouWrap);
    zhouScrollBottom();

    return zhouWrap;
  }

  /**
   * 打字中占位气泡
   */
  function zhouShowTyping() {
    var zhouWrap = document.createElement('div');
    zhouWrap.className = 'zhou_msg zhou_is_bot';

    var zhouAvatar = document.createElement('span');
    zhouAvatar.className = 'zhou_msg_avatar';
    zhouAvatar.textContent = 'AI';

    var zhouBubble = document.createElement('div');
    zhouBubble.className = 'zhou_msg_bubble';
    zhouBubble.innerHTML = '<span class="zhou_typing"><span></span><span></span><span></span></span>';

    zhouWrap.appendChild(zhouAvatar);
    zhouWrap.appendChild(zhouBubble);
    zhouMessagesBox.appendChild(zhouWrap);
    zhouScrollBottom();

    return zhouWrap;
  }

  /**
   * 发送一条问题
   */
  function zhouSendMessage(zhouText) {
    var zhouContent = String(zhouText || '').trim();

    if (zhouBusy) {
      return;
    }

    if (!zhouContent) {
      Zhou.toast('请先输入问题内容', 'error');
      zhouInput.focus();
      return;
    }

    zhouBusy = true;
    zhouSendBtn.disabled = true;

    zhouAppendMessage('user', zhouContent);
    zhouInput.value = '';

    var zhouTyping = zhouShowTyping();
    var zhouPayload = { message: zhouContent, history: zhouHistory.slice(-ZHOU_HISTORY_LIMIT) };

    console.log('[大模型请求]', zhouPayload);

    Zhou.request('/api/llm/chat', { method: 'POST', auth: false, body: zhouPayload })
      .then(function (zhouData) {
        console.log('[大模型响应]', zhouData);

        zhouTyping.remove();
        zhouAppendMessage('assistant', zhouData.reply, zhouData.source);

        zhouHistory.push({ role: 'user', content: zhouContent });
        zhouHistory.push({ role: 'assistant', content: zhouData.reply });

        if (zhouHistory.length > ZHOU_HISTORY_LIMIT * 2) {
          zhouHistory = zhouHistory.slice(-ZHOU_HISTORY_LIMIT * 2);
        }
      })
      .catch(function (zhouErr) {
        console.error('[大模型调用失败]', zhouErr);
        zhouTyping.remove();
        zhouAppendMessage('assistant', '抱歉，助手暂时无法回答（' + zhouErr.message + '），可以稍后再试。');
        Zhou.toast('对话失败：' + zhouErr.message, 'error');
      })
      .finally(function () {
        zhouBusy = false;
        zhouSendBtn.disabled = false;
        zhouInput.focus();
      });
  }

  /* 表单提交 */
  zhouForm.addEventListener('submit', function (zhouEvent) {
    zhouEvent.preventDefault();
    zhouSendMessage(zhouInput.value);
  });

  /* Enter 发送，Shift + Enter 换行 */
  zhouInput.addEventListener('keydown', function (zhouEvent) {
    if (zhouEvent.key === 'Enter' && !zhouEvent.shiftKey) {
      zhouEvent.preventDefault();
      zhouSendMessage(zhouInput.value);
    }
  });

  /* 快捷问题 */
  zhouQuickBox.addEventListener('click', function (zhouEvent) {
    var zhouBtn = zhouEvent.target.closest('.zhou_chip');
    if (!zhouBtn) {
      return;
    }
    zhouSendMessage(zhouBtn.textContent.trim());
  });

  /* 开场提示 */
  zhouAppendMessage(
    'assistant',
    '你好，我是站内助手。可以问我作品推荐、接口分层、数据库表结构，或者收藏与评论怎么用。\n点下面的快捷问题可以直接开始。'
  );
})();
