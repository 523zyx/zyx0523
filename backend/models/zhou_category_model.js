/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：作品分类数据模型，只负责 SQL（分类列表、统计作品数、后台增删改查）
 */

const { zhouQuery, zhouQueryOne } = require('./zhou_db_helper');

/**
 * 查询全部分类，附带该分类下已发布作品数量（前台使用）
 * @returns {Promise<Array>} 分类列表
 */
async function zhouFindCategories() {
  return zhouQuery(
    'SELECT c.id, c.name, c.description, c.sort_order, c.created_at,' +
    ' COUNT(w.id) AS work_count' +
    ' FROM zhou_categories c' +
    ' LEFT JOIN zhou_works w ON w.category_id = c.id AND w.status = 1' +
    ' GROUP BY c.id, c.name, c.description, c.sort_order, c.created_at' +
    ' ORDER BY c.sort_order ASC, c.id ASC'
  );
}

/**
 * 后台分页查询分类（附带该分类下全部作品数，支持名称关键词）
 * @param {{keyword?: string, offset?: number, size?: number}} zhouOptions 查询条件
 * @returns {Promise<{list: Array, total: number}>} 列表与总条数
 */
async function zhouFindCategoriesForAdmin(zhouOptions = {}) {
  const zhouKeyword = (zhouOptions.keyword || '').trim();
  const zhouOffset = Number(zhouOptions.offset) || 0;
  const zhouSize = Number(zhouOptions.size) || 10;

  const zhouWhere = [];
  const zhouParams = [];

  if (zhouKeyword) {
    zhouWhere.push('c.name LIKE ?');
    zhouParams.push('%' + zhouKeyword + '%');
  }

  const zhouWhereSql = zhouWhere.length > 0 ? ' WHERE ' + zhouWhere.join(' AND ') : '';

  const zhouTotalRow = await zhouQueryOne(
    'SELECT COUNT(*) AS total FROM zhou_categories c' + zhouWhereSql,
    zhouParams
  );

  const zhouList = await zhouQuery(
    'SELECT c.id, c.name, c.description, c.sort_order, c.created_at, c.updated_at,' +
    ' COUNT(w.id) AS work_count' +
    ' FROM zhou_categories c' +
    ' LEFT JOIN zhou_works w ON w.category_id = c.id' +
    zhouWhereSql +
    ' GROUP BY c.id, c.name, c.description, c.sort_order, c.created_at, c.updated_at' +
    ' ORDER BY c.sort_order ASC, c.id ASC LIMIT ? OFFSET ?',
    zhouParams.concat([zhouSize, zhouOffset])
  );

  return { list: zhouList, total: Number(zhouTotalRow.total) };
}

/**
 * 按主键查询分类
 * @param {number} zhouId 分类 id
 * @returns {Promise<Object|null>} 分类信息
 */
async function zhouFindCategoryById(zhouId) {
  return zhouQueryOne('SELECT * FROM zhou_categories WHERE id = ?', [zhouId]);
}

/**
 * 统计分类下的作品数量（删除前校验）
 * @param {number} zhouId 分类 id
 * @returns {Promise<number>} 作品数量
 */
async function zhouCountWorksByCategory(zhouId) {
  const zhouRow = await zhouQueryOne(
    'SELECT COUNT(*) AS total FROM zhou_works WHERE category_id = ?',
    [zhouId]
  );
  return Number(zhouRow.total);
}

/**
 * 新增分类
 * @param {{name: string, description?: string, sort_order?: number}} zhouData 分类字段
 * @returns {Promise<number>} 新分类 id
 */
async function zhouCreateCategory(zhouData) {
  const zhouResult = await zhouQuery(
    'INSERT INTO zhou_categories (name, description, sort_order) VALUES (?, ?, ?)',
    [zhouData.name, zhouData.description || null, Number(zhouData.sort_order) || 0]
  );
  return zhouResult.insertId;
}

/**
 * 修改分类（只更新传入的字段）
 * @param {number} zhouId 分类 id
 * @param {Object} zhouData 需要更新的字段
 * @returns {Promise<number>} 影响行数
 */
async function zhouUpdateCategory(zhouId, zhouData) {
  const zhouFields = [];
  const zhouParams = [];

  ['name', 'description', 'sort_order'].forEach(function (zhouField) {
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
    'UPDATE zhou_categories SET ' + zhouFields.join(', ') + ' WHERE id = ?',
    zhouParams
  );
  return zhouResult.affectedRows;
}

/**
 * 删除分类
 * @param {number} zhouId 分类 id
 * @returns {Promise<number>} 影响行数
 */
async function zhouDeleteCategory(zhouId) {
  const zhouResult = await zhouQuery('DELETE FROM zhou_categories WHERE id = ?', [zhouId]);
  return zhouResult.affectedRows;
}

module.exports = {
  zhouFindCategories,
  zhouFindCategoriesForAdmin,
  zhouFindCategoryById,
  zhouCountWorksByCategory,
  zhouCreateCategory,
  zhouUpdateCategory,
  zhouDeleteCategory
};
