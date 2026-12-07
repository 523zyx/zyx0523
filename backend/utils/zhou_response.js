/**
 * 姓名：周雨欣 | 学号：24001010523 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：统一响应工具，所有接口按 { code, msg, data } 返回，code=0 表示成功
 */

/**
 * 成功响应
 * @param {Object} res Express 响应对象
 * @param {*} zhouData 业务数据
 * @param {string} zhouMsg 提示信息
 * @returns {Object} Express 响应
 */
function zhouSuccess(res, zhouData = {}, zhouMsg = '操作成功') {
  return res.json({ code: 0, msg: zhouMsg, data: zhouData });
}

/**
 * 失败响应（仍返回 HTTP 200，由前端按 code 判断）
 * @param {Object} res Express 响应对象
 * @param {number} zhouCode 业务错误码：400 参数错误、401 未登录、403 无权限、404 不存在、500 服务器错误
 * @param {string} zhouMsg 提示信息
 * @param {*} zhouData 附加数据（如错误码）
 * @returns {Object} Express 响应
 */
function zhouFail(res, zhouCode = 500, zhouMsg = '操作失败', zhouData = null) {
  return res.json({ code: zhouCode, msg: zhouMsg, data: zhouData });
}

/**
 * 组装分页结构
 * @param {Array} zhouList 当前页数据
 * @param {number} zhouTotal 总条数
 * @param {number} zhouPage 当前页码
 * @param {number} zhouSize 每页条数
 * @returns {{list: Array, total: number, page: number, size: number}}
 */
function zhouPage(zhouList, zhouTotal, zhouPage, zhouSize) {
  return { list: zhouList, total: zhouTotal, page: zhouPage, size: zhouSize };
}

/**
 * 解析并规范化分页参数
 * @param {Object} zhouQuery 请求 query
 * @param {number} zhouDefaultSize 默认每页条数
 * @returns {{page: number, size: number, offset: number}}
 */
function zhouParsePage(zhouQuery = {}, zhouDefaultSize = 10) {
  const zhouPageNo = Math.max(1, parseInt(zhouQuery.page, 10) || 1);
  const zhouSizeNo = Math.min(100, Math.max(1, parseInt(zhouQuery.size, 10) || zhouDefaultSize));
  return { page: zhouPageNo, size: zhouSizeNo, offset: (zhouPageNo - 1) * zhouSizeNo };
}

module.exports = { zhouSuccess, zhouFail, zhouPage, zhouParsePage };
