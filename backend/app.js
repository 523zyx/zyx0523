/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后端入口，端口固定 9523，统一以 /api 为接口前缀，并托管 frontend/ 与 demo/ 目录
 */

const path = require('path');
const express = require('express');
const cors = require('cors');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const zhouHealthRouter = require('./routes/zhou_health_routes');
const zhouDatabaseRouter = require('./routes/zhou_database_routes');
const zhouWorkRouter = require('./routes/zhou_work_routes');
const zhouCategoryRouter = require('./routes/zhou_category_routes');
const zhouCommentRouter = require('./routes/zhou_comment_routes');
const zhouUserRouter = require('./routes/zhou_user_routes');
const zhouCaptchaRouter = require('./routes/zhou_captcha_routes');
const zhouAdminRouter = require('./routes/zhou_admin_routes');
const zhouLlmRouter = require('./routes/zhou_llm_routes');
const zhouOfflineRouter = require('./routes/zhou_offline_routes');
const { zhouState } = require('./models/zhou_offline_store');
const { zhouTestConnection } = require('./config/zhou_db');
const { zhouFail } = require('./utils/zhou_response');

const zhouApp = express();
const ZHOU_PORT = Number(process.env.PORT) || 9523;

// 支持所有跨域访问
zhouApp.use(cors());
zhouApp.use(express.json());
zhouApp.use(express.urlencoded({ extended: true }));

// 托管前端静态资源与作品演示页
zhouApp.use(express.static(path.join(__dirname, '..', 'frontend')));
zhouApp.use('/demo', express.static(path.join(__dirname, '..', 'demo')));

/**
 * 启动流程：先探测数据库，不可用时启用只读快照降级，再挂载路由并监听
 */
async function zhouBoot() {
  let zhouDbOk = false;

  try {
    zhouDbOk = await zhouTestConnection();
  } catch (zhouErr) {
    zhouDbOk = false;
  }

  zhouState.on = process.env.ZHOU_OFFLINE === '1' || !zhouDbOk;

  if (zhouState.on) {
    console.warn('[降级] 数据库不可用，启用只读快照模式（作品展示可正常浏览）');
  } else {
    console.log('[数据库] 连接正常，使用 MySQL 提供数据');
  }

  // 降级模式必须先挂载，接管读接口
  if (zhouState.on) {
    zhouApp.use('/api', zhouOfflineRouter);
  }

  // 业务接口统一挂载在 /api 下
  zhouApp.use('/api', zhouHealthRouter);
  zhouApp.use('/api', zhouDatabaseRouter);
  zhouApp.use('/api', zhouWorkRouter);
  zhouApp.use('/api', zhouCategoryRouter);
  zhouApp.use('/api', zhouCommentRouter);
  zhouApp.use('/api', zhouUserRouter);
  zhouApp.use('/api', zhouCaptchaRouter);
  zhouApp.use('/api', zhouAdminRouter);
  zhouApp.use('/api', zhouLlmRouter);

  // 未匹配的接口统一返回 404
  zhouApp.use((req, res) => {
    console.error('[接口不存在] ' + req.method + ' ' + req.originalUrl);
    zhouFail(res, 404, '接口不存在');
  });

  // 统一错误处理
  zhouApp.use((zhouErr, req, res, next) => {
    console.error('[服务端错误]', zhouErr);
    zhouFail(res, 500, '服务器内部错误');
  });

  zhouApp.listen(ZHOU_PORT, '0.0.0.0', () => {
    console.log('姓名：周雨欣 | 学号：24001010523');
    console.log('服务已启动：http://localhost:' + ZHOU_PORT);
  });
}

zhouBoot();
