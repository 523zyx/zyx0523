/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：作品数据模型，只负责 SQL（列表、搜索、详情、浏览量、相关推荐、收藏切换）
 */

const { zhouQuery, zhouQueryOne, zhouTransaction } = require('./zhou_db_helper');

// 列表页需要的字段（不含详情正文）
const ZHOU_WORK_LIST_FIELDS = [
  'w.id', 'w.title', 'w.cover', 'w.summary', 'w.category_id', 'w.tech_stack', 'w.tags',
  'w.demo_url', 'w.repo_url', 'w.author_id', 'w.views', 'w.likes', 'w.status',
  'w.created_at', 'w.updated_at', 'c.name AS category_name', 'u.nickname AS author_nickname'
].join(', ');

// 详情页需要的字段（含正文）
const ZHOU_WORK_DETAIL_FIELDS = 'w.*, c.name AS category_name, u.nickname AS author_nickname';

/**
 * 按条件分页查询已发布作品（同时用于作品列表与关键词搜索）
 * @param {{categoryId?: number, keyword?: string, offset?: number, size?: number}} zhouOptions 查询条件
 * @returns {Promise<{list: Array, total: number}>} 列表与总条数
 */
async function zhouFindWorkList(zhouOptions = {}) {
  const zhouCategoryId = Number(zhouOptions.categoryId) || 0;
  const zhouKeyword = (zhouOptions.keyword || '').trim();
  const zhouOffset = Number(zhouOptions.offset) || 0;
  const zhouSize = Number(zhouOptions.size) || 9;

  const zhouWhere = ['w.status = 1'];
  const zhouParams = [];

  if (zhouCategoryId > 0) {
    zhouWhere.push('w.category_id = ?');
    zhouParams.push(zhouCategoryId);
  }

  if (zhouKeyword) {
    zhouWhere.push('(w.title LIKE ? OR w.summary LIKE ? OR w.tech_stack LIKE ? OR w.tags LIKE ?)');
    const zhouLike = '%' + zhouKeyword + '%';
    zhouParams.push(zhouLike, zhouLike, zhouLike, zhouLike);
  }

  const zhouWhereSql = ' WHERE ' + zhouWhere.join(' AND ');

  const zhouTotalRow = await zhouQueryOne(
    'SELECT COUNT(*) AS total FROM zhou_works w' + zhouWhereSql,
    zhouParams
  );

  const zhouList = await zhouQuery(
    'SELECT ' + ZHOU_WORK_LIST_FIELDS +
    ' FROM zhou_works w' +
    ' LEFT JOIN zhou_categories c ON c.id = w.category_id' +
    ' LEFT JOIN zhou_users u ON u.id = w.author_id' +
    zhouWhereSql +
    ' ORDER BY w.created_at DESC, w.id DESC LIMIT ? OFFSET ?',
    zhouParams.concat([zhouSize, zhouOffset])
  );

  return { list: zhouList, total: Number(zhouTotalRow.total) };
}

/**
 * 按主键查询作品详情（含分类名与作者昵称）
 * @param {number} zhouId 作品 id
 * @returns {Promise<Object|null>} 作品详情
 */
async function zhouFindWorkById(zhouId) {
  return zhouQueryOne(
    'SELECT ' + ZHOU_WORK_DETAIL_FIELDS +
    ' FROM zhou_works w' +
    ' LEFT JOIN zhou_categories c ON c.id = w.category_id' +
    ' LEFT JOIN zhou_users u ON u.id = w.author_id' +
    ' WHERE w.id = ?',
    [zhouId]
  );
}

/**
 * 浏览量加一
 * @param {number} zhouId 作品 id
 * @returns {Promise<void>}
 */
async function zhouIncreaseWorkViews(zhouId) {
  await zhouQuery('UPDATE zhou_works SET views = views + 1 WHERE id = ?', [zhouId]);
}

/**
 * 查询同分类相关推荐，不足时用其他热门作品补齐
 * @param {number} zhouId 当前作品 id
 * @param {number} zhouCategoryId 当前作品分类
 * @param {number} zhouLimit 推荐条数
 * @returns {Promise<Array>} 推荐作品列表
 */
async function zhouFindRecommendWorks(zhouId, zhouCategoryId, zhouLimit = 4) {
  const zhouSameCategory = await zhouQuery(
    'SELECT ' + ZHOU_WORK_LIST_FIELDS +
    ' FROM zhou_works w' +
    ' LEFT JOIN zhou_categories c ON c.id = w.category_id' +
    ' LEFT JOIN zhou_users u ON u.id = w.author_id' +
    ' WHERE w.status = 1 AND w.id <> ? AND w.category_id = ?' +
    ' ORDER BY w.views DESC, w.id DESC LIMIT ?',
    [zhouId, zhouCategoryId, zhouLimit]
  );

  if (zhouSameCategory.length >= zhouLimit) {
    return zhouSameCategory;
  }

  const zhouExcludeIds = [zhouId].concat(zhouSameCategory.map(function (zhouItem) {
    return zhouItem.id;
  }));
  const zhouPlaceholders = zhouExcludeIds.map(function () {
    return '?';
  }).join(', ');
  const zhouRest = await zhouQuery(
    'SELECT ' + ZHOU_WORK_LIST_FIELDS +
    ' FROM zhou_works w' +
    ' LEFT JOIN zhou_categories c ON c.id = w.category_id' +
    ' LEFT JOIN zhou_users u ON u.id = w.author_id' +
    ' WHERE w.status = 1 AND w.id NOT IN (' + zhouPlaceholders + ')' +
    ' ORDER BY w.views DESC, w.id DESC LIMIT ?',
    zhouExcludeIds.concat([zhouLimit - zhouSameCategory.length])
  );

  return zhouSameCategory.concat(zhouRest);
}

/**
 * 查询用户对某作品的收藏状态
 * @param {number} zhouWorkId 作品 id
 * @param {number} zhouUserId 用户 id
 * @returns {Promise<boolean>} 是否已收藏
 */
async function zhouIsWorkLiked(zhouWorkId, zhouUserId) {
  const zhouRow = await zhouQueryOne(
    'SELECT id FROM zhou_likes WHERE work_id = ? AND user_id = ?',
    [zhouWorkId, zhouUserId]
  );
  return !!zhouRow;
}

/**
 * 切换收藏状态：已收藏则取消，未收藏则新增，并同步作品收藏数
 * @param {number} zhouWorkId 作品 id
 * @param {number} zhouUserId 用户 id
 * @returns {Promise<{liked: boolean, likes: number}>} 切换后的状态与收藏数
 */
async function zhouToggleWorkLike(zhouWorkId, zhouUserId) {
  return zhouTransaction(async function (zhouConn) {
    const [zhouRows] = await zhouConn.query(
      'SELECT id FROM zhou_likes WHERE work_id = ? AND user_id = ?',
      [zhouWorkId, zhouUserId]
    );

    let zhouLiked = false;

    if (zhouRows.length > 0) {
      await zhouConn.query('DELETE FROM zhou_likes WHERE id = ?', [zhouRows[0].id]);
      await zhouConn.query(
        'UPDATE zhou_works SET likes = IF(likes > 0, likes - 1, 0) WHERE id = ?',
        [zhouWorkId]
      );
      zhouLiked = false;
    } else {
      await zhouConn.query(
        'INSERT INTO zhou_likes (work_id, user_id) VALUES (?, ?)',
        [zhouWorkId, zhouUserId]
      );
      await zhouConn.query('UPDATE zhou_works SET likes = likes + 1 WHERE id = ?', [zhouWorkId]);
      zhouLiked = true;
    }

    const [zhouCountRows] = await zhouConn.query('SELECT likes FROM zhou_works WHERE id = ?', [zhouWorkId]);

    return { liked: zhouLiked, likes: zhouCountRows.length > 0 ? Number(zhouCountRows[0].likes) : 0 };
  });
}

/**
 * 查询某用户收藏的作品列表（个人中心使用）
 * @param {number} zhouUserId 用户 id
 * @param {number} zhouLimit 最多返回条数
 * @returns {Promise<Array>} 收藏作品列表
 */
async function zhouFindLikedWorks(zhouUserId, zhouLimit = 20) {
  return zhouQuery(
    'SELECT ' + ZHOU_WORK_LIST_FIELDS + ', l.created_at AS liked_at' +
    ' FROM zhou_likes l' +
    ' INNER JOIN zhou_works w ON w.id = l.work_id' +
    ' LEFT JOIN zhou_categories c ON c.id = w.category_id' +
    ' LEFT JOIN zhou_users u ON u.id = w.author_id' +
    ' WHERE l.user_id = ? AND w.status = 1' +
    ' ORDER BY l.created_at DESC LIMIT ?',
    [zhouUserId, zhouLimit]
  );
}

/**
 * 后台分页查询作品（不区分上架状态，支持标题/技术栈/标签关键词）
 * @param {{keyword?: string, offset?: number, size?: number}} zhouOptions 查询条件
 * @returns {Promise<{list: Array, total: number}>} 列表与总条数
 */
async function zhouFindWorksForAdmin(zhouOptions = {}) {
  const zhouKeyword = (zhouOptions.keyword || '').trim();
  const zhouOffset = Number(zhouOptions.offset) || 0;
  const zhouSize = Number(zhouOptions.size) || 10;

  const zhouWhere = [];
  const zhouParams = [];

  if (zhouKeyword) {
    zhouWhere.push('(w.title LIKE ? OR w.tech_stack LIKE ? OR w.tags LIKE ?)');
    const zhouLike = '%' + zhouKeyword + '%';
    zhouParams.push(zhouLike, zhouLike, zhouLike);
  }

  const zhouWhereSql = zhouWhere.length > 0 ? ' WHERE ' + zhouWhere.join(' AND ') : '';

  const zhouTotalRow = await zhouQueryOne(
    'SELECT COUNT(*) AS total FROM zhou_works w' + zhouWhereSql,
    zhouParams
  );

  const zhouList = await zhouQuery(
    'SELECT ' + ZHOU_WORK_LIST_FIELDS +
    ' FROM zhou_works w' +
    ' LEFT JOIN zhou_categories c ON c.id = w.category_id' +
    ' LEFT JOIN zhou_users u ON u.id = w.author_id' +
    zhouWhereSql +
    ' ORDER BY w.created_at DESC, w.id DESC LIMIT ? OFFSET ?',
    zhouParams.concat([zhouSize, zhouOffset])
  );

  return { list: zhouList, total: Number(zhouTotalRow.total) };
}

/**
 * 后台新增作品
 * @param {Object} zhouData 作品字段
 * @returns {Promise<number>} 新作品 id
 */
async function zhouCreateWork(zhouData) {
  const zhouResult = await zhouQuery(
    'INSERT INTO zhou_works (title, cover, summary, content, category_id, tech_stack, tags,' +
    ' demo_url, repo_url, author_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      zhouData.title,
      zhouData.cover || null,
      zhouData.summary,
      zhouData.content || null,
      zhouData.category_id,
      zhouData.tech_stack || null,
      zhouData.tags || null,
      zhouData.demo_url || null,
      zhouData.repo_url || null,
      zhouData.author_id,
      zhouData.status === undefined ? 1 : zhouData.status
    ]
  );
  return zhouResult.insertId;
}

/**
 * 后台修改作品（只更新传入的字段）
 * @param {number} zhouId 作品 id
 * @param {Object} zhouData 需要更新的字段
 * @returns {Promise<number>} 影响行数
 */
async function zhouUpdateWork(zhouId, zhouData) {
  const zhouFields = [];
  const zhouParams = [];

  ['title', 'cover', 'summary', 'content', 'category_id', 'tech_stack', 'tags',
    'demo_url', 'repo_url', 'status'].forEach(function (zhouField) {
    if (zhouData[zhouField] !== undefined && zhouData[zhouField] !== null) {
      zhouFields.push(zhouField + ' = ?');
      zhouParams.push(zhouData[zhouField]);
    }
  });

  if (zhouFields.length === 0) {
    return 0;
  }

  zhouParams.push(zhouId);
  const zhouResult = await zhouQuery(
    'UPDATE zhou_works SET ' + zhouFields.join(', ') + ' WHERE id = ?',
    zhouParams
  );
  return zhouResult.affectedRows;
}

/**
 * 后台删除作品（评论与收藏记录随外键级联删除）
 * @param {number} zhouId 作品 id
 * @returns {Promise<number>} 影响行数
 */
async function zhouDeleteWork(zhouId) {
  const zhouResult = await zhouQuery('DELETE FROM zhou_works WHERE id = ?', [zhouId]);
  return zhouResult.affectedRows;
}

module.exports = {
  zhouFindWorkList,
  zhouFindWorkById,
  zhouIncreaseWorkViews,
  zhouFindRecommendWorks,
  zhouIsWorkLiked,
  zhouToggleWorkLike,
  zhouFindLikedWorks,
  zhouFindWorksForAdmin,
  zhouCreateWork,
  zhouUpdateWork,
  zhouDeleteWork
};
