import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  batchVerify = '/owl/dataVerify/batchVerify',
  export = '/owl/dataVerify/export',
  getVerifyByTableName = '/owl/dataVerify/getVerifyByTableName',
  info = '/owl/dataVerify',
  list = '/owl/dataVerify/list',
  root = '/owl/dataVerify',
  testSQL = '/owl/dataVerify/testSQL',
}

export interface DataVerify {
  verifyId?: string;
  tableName?: string;
  tableDes?: string;
  className?: string;
  fieldName?: string;
  fieldDes?: string;
  fieldType?: string;
  javaField?: string;
  javaType?: string;
  ifRequired?: string;
  verifyRequiredMessage?: string;
  fieldMin?: number;
  fieldMax?: number;
  verifyLenMessage?: string;
  verifyPatternNo?: string;
  verifyPatternName?: string;
  verifyPattern?: string;
  verifyPatternMessage?: string;
  verifySqlNo?: string;
  verifySqlName?: string;
  verifySql?: string;
  verifySqlMessage?: string;
  verifyOtherName?: string;
  verifyOther?: string;
  verifyOtherMessage?: string;
  paras?: string;
  businessType?: string;
  veriryType?: string;
  ruleType?: string;
  filterJava?: string;
  filterSql?: string;
  ifEnableVerify?: string;
  processedSql?: string;
  sort?: number;
  remark?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询数据校验分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listDataVerify(params?: PageQuery) {
  return requestClient.get<PageResult<DataVerify>>(Api.list, { params });
}

/**
 * 根据表名获取数据校验
 * @param tableName 表名
 * @returns 数据校验列表
 */
export function getVerifyByTableName(tableName: string) {
  return requestClient.get<DataVerify[]>(`${Api.getVerifyByTableName}/${tableName}`);
}

/**
 * 查询数据校验信息
 * @param verifyId 校验ID
 * @returns 数据校验信息
 */
export function getDataVerify(verifyId: ID) {
  return requestClient.get<DataVerify>(`${Api.info}/${verifyId}`);
}

/**
 * 新增数据校验
 * @param data 参数
 * @returns void
 */
export function addDataVerify(data: Partial<DataVerify>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改数据校验
 * @param data 参数
 * @returns void
 */
export function updateDataVerify(data: Partial<DataVerify>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除数据校验
 * @param verifyIds ids
 * @returns void
 */
export function delDataVerify(verifyIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${verifyIds}`);
}

/**
 * 测试SQL语句
 * @param data 参数
 * @returns 测试结果
 */
export function testSQL(data: Partial<DataVerify>) {
  return requestClient.postWithMsg<any>(Api.testSQL, data);
}

/**
 * 批量校验数据并写入错误表
 * @param tableName 表名
 * @returns void
 */
export function batchVerify(tableName: string) {
  return requestClient.postWithMsg<void>(`${Api.batchVerify}/${tableName}`, {});
}

/**
 * 导出数据校验
 * @param params 查询参数
 * @returns Blob
 */
export function exportDataVerify(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}