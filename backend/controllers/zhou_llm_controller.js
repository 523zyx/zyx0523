/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：大模型对话控制器，代理调用 OpenAI 兼容接口；未配置密钥或调用失败时降级为本地知识库回答
 */

const { zhouSuccess, zhouFail } = require('../utils/zhou_response');

const ZHOU_SYSTEM_PROMPT =
  '你是「周雨欣个人作品展示」网站的站内助手，回答要简洁、友好、分点表达，控制在 200 字以内。' +
  '本站技术栈为原生 HTML/CSS/JavaScript + Node.js/Express + MySQL，端口 9523，接口统一以 /api 为前缀。' +
  '页面包括首页、作品列表 list.html、作品详情 detail.html、搜索 search.html、关于 about.html、登录 login.html、' +
  '注册 register.html、个人中心 profile.html、后台管理 admin.html、AI 助手 chat.html。' +
  '本站收录 12 个作品：数据大屏 · 地理飞线圈、Three.js 三维场景、智能客服架构图、Mermaid 三类图表、粒子文字动画、' +
  '异步流程 · 包饺子、商品列表 · dummyjson、两种定时器、fetch 请求接口、数 7 游戏、数据类型卡片、个人作品展示网站（本站）。' +
  '分类共 8 个：前端页面、课程项目、UI 设计、工具作品、练习组件、Canvas 动画、数据可视化、全栈联调。' +
  '每个作品详情页都有「在线演示」按钮，可直接打开对应作品页面。' +
  '若问题超出站点范围，可以简短回答后引导回站点内容。';

const ZHOU_LLM_TIMEOUT = 20000;

/**
 * 本地知识库回答：未配置密钥或调用失败时兜底，保证演示不中断
 * @param {string} zhouMessage 用户问题
 * @returns {string} 回答文本
 */
function zhouLocalAnswer(zhouMessage) {
  const zhouText = zhouMessage.toLowerCase();

  if (/作品|推荐|案例/.test(zhouText)) {
    return (
      '本站共收录 12 个作品，分为前端页面、课程项目、UI 设计、工具作品、练习组件、Canvas 动画、数据可视化、全栈联调 8 个分类。\n' +
      '代表作有：数据大屏 · 地理飞线圈、Three.js 三维场景、智能客服架构图、Mermaid 三类图表、粒子文字动画。\n' +
      '可以在「作品列表」按分类筛选，也可以在首页看推荐轮播；详情页的「在线演示」可直接打开作品页面。'
    );
  }

  if (/接口|后端|express|api/.test(zhouText)) {
    return (
      '后端使用 Node.js + Express，按 routes / controllers / models / middlewares / utils 分层，共 30 个接口。\n' +
      '前台与公共 16 个（作品、分类、评论、用户、验证码、健康检查等），后台 13 个（三套 CRUD + 统计），大模型 1 个，' +
      '全部以 /api 为前缀，统一返回 { code, msg, data }。'
    );
  }

  if (/数据库|mysql|表|字段/.test(zhouText)) {
    return (
      '数据库为 MySQL，库名 zhou_portfolio，共 5 张表：zhou_users、zhou_categories、zhou_works、zhou_comments、zhou_likes。\n' +
      '表名字段统一 zhou_ 前缀，字符集 utf8mb4；建表与测试数据的 SQL 都记录在 backend/zhou_database.md，可据此完整重建。'
    );
  }

  if (/收藏|点赞|评论/.test(zhouText)) {
    return (
      '收藏和评论都需要登录：登录后进入作品详情页，点「收藏」即可加入个人中心；评论区可以直接发言（1-500 字）。\n' +
      '未登录时点击会先跳转登录页，登录成功会自动回到原来的作品页。'
    );
  }

  if (/搜索|查找|关键词/.test(zhouText)) {
    return (
      '搜索页支持关键词匹配作品标题、摘要、技术栈与标签，结果支持分页，最近的搜索记录会保存在本机浏览器中。\n' +
      '例如搜索「接口」可以找到前后端联调相关作品。'
    );
  }

  if (/技术栈|技术|前端/.test(zhouText)) {
    return (
      '前端为原生 HTML/CSS/JavaScript，不使用任何框架与 CDN；动效用 CSS transition、requestAnimationFrame 与 IntersectionObserver 实现。\n' +
      '后端为 Node.js + Express + MySQL，密码使用 bcrypt 加密，鉴权使用 JWT。'
    );
  }

  if (/后台|管理|admin/.test(zhouText)) {
    return (
      '后台管理页需要管理员账号登录（测试账号 zhouyuxin / admin123）。\n' +
      '后台包含数据看板、作品管理、分类管理、用户管理，支持搜索、分页、新增、编辑与删除。'
    );
  }

  return (
    '这是周雨欣的个人作品展示站，你可以问我：推荐作品、接口设计、数据库表结构、收藏与评论怎么用、搜索怎么玩、后台管理怎么进。\n' +
    '（大模型暂时不可用，返回的是站内本地回答；配置 LLM_API_KEY 后可切换为真实大模型回复。）'
  );
}

/**
 * 规范化历史对话：只保留 user / assistant，最多 6 条
 */
function zhouNormalizeHistory(zhouHistory) {
  if (!Array.isArray(zhouHistory)) {
    return [];
  }

  return zhouHistory
    .filter((zhouItem) => zhouItem && (zhouItem.role === 'user' || zhouItem.role === 'assistant'))
    .map((zhouItem) => ({
      role: zhouItem.role,
      content: String(zhouItem.content || '').slice(0, 500)
    }))
    .slice(-6);
}

/**
 * 调用 OpenAI 兼容的对话接口
 * @param {Array} zhouMessages 完整消息数组
 * @returns {Promise<string>} 模型回复
 */
async function zhouCallModel(zhouMessages) {
  const zhouBaseUrl = process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1/chat/completions';
  const zhouModel = process.env.LLM_MODEL || 'deepseek-chat';
  const zhouController = new AbortController();
  const zhouTimer = setTimeout(() => zhouController.abort(), ZHOU_LLM_TIMEOUT);

  try {
    const zhouRes = await fetch(zhouBaseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + process.env.LLM_API_KEY
      },
      body: JSON.stringify({
        model: zhouModel,
        messages: zhouMessages,
        temperature: 0.7,
        max_tokens: 600,
        stream: false
      }),
      signal: zhouController.signal
    });

    const zhouJson = await zhouRes.json();

    if (!zhouRes.ok) {
      throw new Error(zhouJson.error ? zhouJson.error.message : '大模型接口返回 ' + zhouRes.status);
    }

    const zhouReply =
      zhouJson.choices && zhouJson.choices[0] && zhouJson.choices[0].message
        ? String(zhouJson.choices[0].message.content || '').trim()
        : '';

    if (!zhouReply) {
      throw new Error('大模型返回内容为空');
    }

    return zhouReply;
  } finally {
    clearTimeout(zhouTimer);
  }
}

/**
 * POST /api/llm/chat
 * 请求体：{ message: string, history: [{ role, content }] }
 */
async function zhouChat(req, res) {
  const zhouMessage = String((req.body && req.body.message) || '').trim();
  const zhouHistory = zhouNormalizeHistory(req.body && req.body.history);

  if (!zhouMessage) {
    return zhouFail(res, 400, '请输入问题内容');
  }

  if (zhouMessage.length > 500) {
    return zhouFail(res, 400, '问题内容不能超过 500 字');
  }

  const zhouMessages = [{ role: 'system', content: ZHOU_SYSTEM_PROMPT }]
    .concat(zhouHistory)
    .concat([{ role: 'user', content: zhouMessage }]);

  if (!process.env.LLM_API_KEY) {
    console.log('[大模型] 未配置 LLM_API_KEY，使用本地知识库回答：' + zhouMessage);
    return zhouSuccess(
      res,
      { reply: zhouLocalAnswer(zhouMessage), source: 'local' },
      '未配置大模型密钥，已返回本地回答'
    );
  }

  try {
    console.log('[大模型] 请求模型：' + (process.env.LLM_MODEL || 'deepseek-chat'));
    const zhouReply = await zhouCallModel(zhouMessages);
    console.log('[大模型] 调用成功，回复长度：' + zhouReply.length);

    return zhouSuccess(res, { reply: zhouReply, source: 'api' }, '大模型回复成功');
  } catch (zhouErr) {
    console.error('[大模型] 调用失败：' + zhouErr.message);
    return zhouSuccess(
      res,
      { reply: zhouLocalAnswer(zhouMessage), source: 'local' },
      '大模型调用失败，已切换为本地回答'
    );
  }
}

module.exports = { zhouChat };
