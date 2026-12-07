/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：作品详情页脚本，通过 URLSearchParams 取 id 调详情接口，负责渲染详情、收藏切换、评论列表与发表、相关推荐
 */

(function () {
  'use strict';

  var zhouWorkId = Number(Zhou.getQuery('id'));

  if (!zhouWorkId || zhouWorkId < 1) {
    Zhou.toast('URL 中缺少有效的作品 id，正在返回列表页', 'error');
    window.setTimeout(function () {
      window.location.replace('list.html');
    }, 900);
    return;
  }

  var zhouCoverBox = document.getElementById('zhou_detail_cover');
  var zhouTitle = document.getElementById('zhou_detail_title');
  var zhouMeta = document.getElementById('zhou_detail_meta');
  var zhouTags = document.getElementById('zhou_detail_tags');
  var zhouActions = document.getElementById('zhou_detail_actions');
  var zhouContent = document.getElementById('zhou_detail_content');

  var zhouCommentForm = document.getElementById('zhou_comment_form');
  var zhouCommentInput = document.getElementById('zhou_comment_input');
  var zhouCommentError = document.getElementById('zhou_comment_error');
  var zhouCommentSubmit = document.getElementById('zhou_comment_submit');
  var zhouCommentList = document.getElementById('zhou_comment_list');
  var zhouCommentEmpty = document.getElementById('zhou_comment_empty');
  var zhouCommentTotal = document.getElementById('zhou_comment_total');

  /**
   * 把逗号分隔的字符串拆成标签数组
   */
  function zhouSplitTags(zhouText) {
    if (!zhouText) {
      return [];
    }
    return String(zhouText)
      .split(/[,，]/)
      .map(function (zhouItem) {
        return zhouItem.trim();
      })
      .filter(function (zhouItem) {
        return Boolean(zhouItem);
      });
  }

  /**
   * 正文按换行拆成段落，避免整体塞进一个 <p>
   */
  function zhouRenderContent(zhouText) {
    var zhouParagraphs = String(zhouText || '暂无详细说明')
      .split(/\n+/)
      .filter(function (zhouItem) {
        return zhouItem.trim();
      });

    zhouContent.innerHTML = zhouParagraphs
      .map(function (zhouItem) {
        return '<p>' + Zhou.escape(zhouItem.trim()) + '</p>';
      })
      .join('');
  }

  /**
   * 收藏按钮状态同步
   */
  function zhouUpdateLike(zhouLiked, zhouLikes) {
    var zhouBtn = document.getElementById('zhou_like_btn');
    if (!zhouBtn) {
      return;
    }

    zhouBtn.classList.toggle('zhou_btn_ghost', !zhouLiked);
    zhouBtn.innerHTML =
      '<i class="zhou_icon zhou_icon-heart"></i> ' + (zhouLiked ? '已收藏' : '收藏');
    document.getElementById('zhou_side_likes').textContent = Number(zhouLikes || 0);
  }

  /**
   * 渲染详情主体
   */
  function zhouRenderDetail(zhouWork) {
    document.title = zhouWork.title + ' | 周雨欣 24001010523';
    document.getElementById('zhou_breadcrumb_title').textContent = zhouWork.title;

    zhouCoverBox.innerHTML =
      '<img src="' +
      Zhou.escape(zhouWork.cover || 'images/zhou_work_1.svg') +
      '" alt="' +
      Zhou.escape(zhouWork.title) +
      '" />';

    zhouTitle.textContent = zhouWork.title;

    zhouMeta.innerHTML =
      '<span><i class="zhou_icon zhou_icon-user"></i>' +
      Zhou.escape(zhouWork.author_nickname || '匿名作者') +
      '</span>' +
      '<span><i class="zhou_icon zhou_icon-grid"></i>' +
      Zhou.escape(zhouWork.category_name || '未分类') +
      '</span>' +
      '<span><i class="zhou_icon zhou_icon-comment"></i>发布于 ' +
      Zhou.formatDate(zhouWork.created_at) +
      '</span>';

    // 技术栈 + 标签
    var zhouTagList = zhouSplitTags(zhouWork.tech_stack).concat(zhouSplitTags(zhouWork.tags));
    zhouTags.innerHTML = zhouTagList
      .map(function (zhouTag) {
        return '<li class="zhou_tag">' + Zhou.escape(zhouTag) + '</li>';
      })
      .join('');

    // 收藏 / 演示 / 仓库
    var zhouActionHtml =
      '<button class="zhou_btn zhou_btn_small' +
      (zhouWork.liked ? '' : ' zhou_btn_ghost') +
      '" id="zhou_like_btn" type="button">' +
      '<i class="zhou_icon zhou_icon-heart"></i> ' +
      (zhouWork.liked ? '已收藏' : '收藏') +
      '</button>';

    if (zhouWork.demo_url) {
      zhouActionHtml +=
        '<a class="zhou_btn zhou_btn_ghost zhou_btn_small" href="' +
        Zhou.escape(zhouWork.demo_url) +
        '" target="_blank" rel="noopener">在线演示</a>';
    }

    if (zhouWork.repo_url) {
      zhouActionHtml +=
        '<a class="zhou_btn zhou_btn_ghost zhou_btn_small" href="' +
        Zhou.escape(zhouWork.repo_url) +
        '" target="_blank" rel="noopener">源码仓库</a>';
    }

    zhouActions.innerHTML = zhouActionHtml;

    zhouRenderContent(zhouWork.content);

    // 右侧作品信息
    document.getElementById('zhou_side_category').textContent = zhouWork.category_name || '未分类';
    document.getElementById('zhou_side_author').textContent = zhouWork.author_nickname || '匿名作者';
    document.getElementById('zhou_side_created').textContent = Zhou.formatDate(zhouWork.created_at);
    document.getElementById('zhou_side_updated').textContent = Zhou.formatDate(
      zhouWork.updated_at || zhouWork.created_at
    );
    document.getElementById('zhou_side_views').textContent = Number(zhouWork.views || 0);
    document.getElementById('zhou_side_likes').textContent = Number(zhouWork.likes || 0);
  }

  /**
   * 加载详情
   */
  function zhouLoadDetail() {
    Zhou.get('/api/works/detail', { id: zhouWorkId })
      .then(function (zhouWork) {
        zhouRenderDetail(zhouWork);
        Zhou.addView(zhouWork);
      })
      .catch(function (zhouErr) {
        zhouTitle.textContent = '作品不存在或已下架';
        zhouContent.innerHTML =
          '<p>没有找到 id 为 ' +
          zhouWorkId +
          ' 的作品，可能已被作者下架。</p><p><a class="zhou_back_link" href="list.html">返回作品列表</a></p>';
        Zhou.toast('作品加载失败：' + zhouErr.message, 'error');
      });
  }

  /**
   * 相关推荐
   */
  function zhouLoadRecommend() {
    var zhouBox = document.getElementById('zhou_side_related');

    Zhou.get('/api/works/recommend', { id: zhouWorkId })
      .then(function (zhouData) {
        var zhouList = zhouData.list || [];

        if (!zhouList.length) {
          zhouBox.innerHTML = '<p class="zhou_empty_desc">暂无相关推荐</p>';
          return;
        }

        zhouBox.innerHTML = zhouList
          .map(function (zhouItem) {
            return (
              '<a class="zhou_side_link" href="detail.html?id=' +
              Number(zhouItem.id) +
              '">' +
              '<i class="zhou_icon zhou_icon-arrow-right"></i>' +
              '<span>' +
              Zhou.escape(zhouItem.title) +
              '</span>' +
              '</a>'
            );
          })
          .join('');
      })
      .catch(function (zhouErr) {
        zhouBox.innerHTML = '<p class="zhou_empty_desc">相关推荐加载失败</p>';
        console.error('[相关推荐失败]', zhouErr);
      });
  }

  /**
   * 评论条目 HTML
   */
  function zhouCommentHtml(zhouComment) {
    var zhouName = zhouComment.nickname || '匿名用户';

    return (
      '<div class="zhou_comment">' +
      '<span class="zhou_avatar">' +
      Zhou.escape(String(zhouName).slice(0, 1)) +
      '</span>' +
      '<div class="zhou_comment_body">' +
      '<div class="zhou_comment_head"><span class="zhou_comment_name">' +
      Zhou.escape(zhouName) +
      '</span><span>' +
      Zhou.formatDate(zhouComment.created_at) +
      '</span></div>' +
      '<p class="zhou_comment_text">' +
      Zhou.escape(zhouComment.content) +
      '</p>' +
      '</div></div>'
    );
  }

  /**
   * 加载评论列表
   */
  function zhouLoadComments() {
    Zhou.get('/api/comments/list', { work_id: zhouWorkId, page: 1, size: 50 })
      .then(function (zhouData) {
        var zhouList = zhouData.list || [];

        zhouCommentTotal.textContent = Number(zhouData.total || 0);
        zhouCommentEmpty.hidden = zhouList.length > 0;
        zhouCommentList.innerHTML = zhouList
          .map(function (zhouComment) {
            return zhouCommentHtml(zhouComment);
          })
          .join('');
      })
      .catch(function (zhouErr) {
        console.error('[评论加载失败]', zhouErr);
        zhouCommentEmpty.hidden = false;
        zhouCommentEmpty.querySelector('.zhou_empty_title').textContent = '评论加载失败';
      });
  }

  /**
   * 收藏 / 取消收藏
   */
  zhouActions.addEventListener('click', function (zhouEvent) {
    var zhouBtn = zhouEvent.target.closest('#zhou_like_btn');
    if (!zhouBtn || zhouBtn.disabled) {
      return;
    }

    if (!Zhou.isLogin()) {
      Zhou.toast('请先登录后再收藏', 'error');
      window.location.href = 'login.html?redirect=' + encodeURIComponent('detail.html?id=' + zhouWorkId);
      return;
    }

    zhouBtn.disabled = true;

    Zhou.request('/api/works/like', { method: 'POST', body: { work_id: zhouWorkId } })
      .then(function (zhouData) {
        zhouUpdateLike(zhouData.liked, zhouData.likes);
        Zhou.toast(zhouData.liked ? '收藏成功' : '已取消收藏', 'ok');
      })
      .catch(function (zhouErr) {
        Zhou.toast('操作失败：' + zhouErr.message, 'error');
      })
      .finally(function () {
        zhouBtn.disabled = false;
      });
  });

  /**
   * 发表评论
   */
  zhouCommentForm.addEventListener('submit', function (zhouEvent) {
    zhouEvent.preventDefault();

    var zhouText = zhouCommentInput.value.trim();
    zhouCommentError.textContent = '';

    if (!Zhou.isLogin()) {
      Zhou.toast('请先登录后再发表评论', 'error');
      window.location.href = 'login.html?redirect=' + encodeURIComponent('detail.html?id=' + zhouWorkId);
      return;
    }

    if (!zhouText) {
      zhouCommentError.textContent = '评论内容不能为空';
      zhouCommentInput.classList.add('zhou_is_error');
      return;
    }

    if (zhouText.length > 500) {
      zhouCommentError.textContent = '评论内容不能超过 500 字';
      zhouCommentInput.classList.add('zhou_is_error');
      return;
    }

    zhouCommentInput.classList.remove('zhou_is_error');
    zhouCommentSubmit.disabled = true;
    zhouCommentSubmit.textContent = '提交中…';

    Zhou.request('/api/comments/add', {
      method: 'POST',
      body: { work_id: zhouWorkId, content: zhouText }
    })
      .then(function (zhouComment) {
        zhouCommentEmpty.hidden = true;
        zhouCommentList.insertAdjacentHTML('afterbegin', zhouCommentHtml(zhouComment));
        zhouCommentTotal.textContent = Number(zhouCommentTotal.textContent || 0) + 1;
        zhouCommentInput.value = '';
        Zhou.toast('评论发表成功', 'ok');
      })
      .catch(function (zhouErr) {
        zhouCommentError.textContent = zhouErr.message;
        Zhou.toast('评论失败：' + zhouErr.message, 'error');
      })
      .finally(function () {
        zhouCommentSubmit.disabled = false;
        zhouCommentSubmit.textContent = '发表评论';
      });
  });

  zhouCommentInput.addEventListener('input', function () {
    zhouCommentError.textContent = '';
    zhouCommentInput.classList.remove('zhou_is_error');
  });

  zhouLoadDetail();
  zhouLoadRecommend();
  zhouLoadComments();
})();
