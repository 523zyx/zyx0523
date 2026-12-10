/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 说明：只读快照存储，云端部署环境没有 MySQL 时用于降级展示
 */

const fs = require('fs');
const path = require('path');

// 是否处于降级模式，由入口在启动时探测数据库后设置
const zhouState = { on: false };

let zhouData = { works: [], categories: [], users: [], comments: [] };

try {
  const zhouFile = path.join(__dirname, '..', 'data', 'zhou_snapshot.json');
  zhouData = JSON.parse(fs.readFileSync(zhouFile, 'utf8'));
} catch (zhouErr) {
  console.error('[降级] 快照文件读取失败：' + zhouErr.message);
}

// 按 id 找分类
function zhouFindCategory(zhouId) {
  return zhouData.categories.find((zhouItem) => zhouItem.id === Number(zhouId)) || null;
}

// 按 id 找用户
function zhouFindUser(zhouId) {
  return zhouData.users.find((zhouItem) => zhouItem.id === Number(zhouId)) || null;
}

// 组装列表与详情共用的关联字段
function zhouBuildWork(zhouWork, zhouWithContent) {
  const zhouCategory = zhouFindCategory(zhouWork.category_id);
  const zhouAuthor = zhouFindUser(zhouWork.author_id);
  const zhouItem = {
    id: zhouWork.id,
    title: zhouWork.title,
    cover: zhouWork.cover,
    summary: zhouWork.summary,
    category_id: zhouWork.category_id,
    tech_stack: zhouWork.tech_stack,
    tags: zhouWork.tags,
    demo_url: zhouState.on ? null : zhouWork.demo_url,
    repo_url: zhouWork.repo_url,
    author_id: zhouWork.author_id,
    views: zhouWork.views,
    likes: zhouWork.likes,
    status: zhouWork.status,
    created_at: zhouWork.created_at,
    updated_at: zhouWork.updated_at,
    category_name: zhouCategory ? zhouCategory.name : null,
    author_nickname: zhouAuthor ? zhouAuthor.nickname : null
  };

  if (zhouWithContent) {
    zhouItem.content = zhouWork.content;
  }

  return zhouItem;
}

// 分页截取
function zhouSlicePage(zhouList, zhouPageNo, zhouSize) {
  const zhouStart = (zhouPageNo - 1) * zhouSize;
  return zhouList.slice(zhouStart, zhouStart + zhouSize);
}

module.exports = {
  zhouState,
  zhouData,
  zhouFindCategory,
  zhouFindUser,
  zhouBuildWork,
  zhouSlicePage
};
