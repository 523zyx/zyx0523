/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：MySQL 连接池配置，凭据统一从 backend/.env 读取，代码中不出现明文凭据
 */

const path = require('path');
const mysql = require('mysql2/promise');

// 加载 backend/.env（不依赖启动时的工作目录）
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const zhouPool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

/**
 * 检测数据库是否可用
 * @returns {Promise<boolean>} 连接成功返回 true，失败返回 false
 */
async function zhouTestConnection() {
  try {
    await zhouPool.query('SELECT 1');
    return true;
  } catch (zhouErr) {
    console.error('[数据库连接失败]', zhouErr.message);
    return false;
  }
}

module.exports = { zhouPool, zhouTestConnection };
