import type { TransCode, TransCodeQuery, TransCodeCheckParams } from './model';
import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  transCodeList = '/output/transCode/list',
  transCodeExport = '/output/transCode/export',
  root = '/output/transCode',
  editList = '/output/transCode/edit/list',
  editExport = '/output/transCode/edit/export',
  checkList = '/output/transCode/check/list',
  checkAgree = '/output/transCode/check/checkAgree',
  checkRefuse = '/output/transCode/check/checkRefuse',
  checkExport = '/output/transCode/check/export',
  completeList = '/output/transCode/complete/list',
  completeExport = '/output/transCode/complete/export',
}

/**
 * 维护页面
 */

/**
 * 获取交易编码列表
 * @param params 参数
 * @returns TransCode[]
 */
export function transCodeList(params?: TransCodeQuery) {
  return requestClient.get<PageResult<TransCode>>(Api.transCodeList, {
    params,
  });
}

/**
 * 导出交易编码
 * @param data 请求参数
 * @returns blob
 */
export function transCodeExport(data: Partial<TransCode>) {
  return commonExport(Api.transCodeExport, data);
}

/**
 * 查询交易编码详情
 * @param transCode 交易编码
 * @returns 交易编码信息
 */
export function transCodeDetail(transCode: ID) {
  return requestClient.get<TransCode>(`${Api.root}/${transCode}`);
}

/**
 * 新增交易编码
 * @param data 参数
 * @returns void
 */
export function transCodeAdd(data: Partial<TransCode>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 更新交易编码
 * @param data 参数
 * @returns void
 */
export function transCodeUpdate(data: Partial<TransCode>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除交易编码
 * @param transCodes 交易编码数组
 * @returns void
 */
export function transCodeRemove(transCodes: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${transCodes}`);
}

/**
 * 编辑页面
 */

/**
 * 查询编辑中的交易编码列表
 * @param params 参数
 * @returns TransCode[]
 */
export function transCodeEditList(params?: TransCodeQuery) {
  return requestClient.get<PageResult<TransCode>>(Api.editList, { params });
}

/**
 * 查询编辑中的交易编码详情
 * @param transCode 交易编码
 * @returns 交易编码信息
 */
export function transCodeEditDetail(transCode: ID) {
  return requestClient.get<TransCode>(`${Api.root}/edit/${transCode}`);
}

/**
 * 更新编辑中的交易编码
 * @param data 参数
 * @returns void
 */
export function transCodeEditUpdate(data: Partial<TransCode>) {
  return requestClient.putWithMsg<void>(`${Api.root}/edit`, data);
}

/**
 * 导出编辑中的交易编码
 * @param data 请求参数
 * @returns blob
 */
export function transCodeEditExport(data: Partial<TransCode>) {
  return commonExport(Api.editExport, data);
}

/**
 * 审核页面
 */

/**
 * 查询待审核的交易编码列表
 * @param params 参数
 * @returns TransCode[]
 */
export function transCodeCheckList(params?: TransCodeQuery) {
  return requestClient.get<PageResult<TransCode>>(Api.checkList, { params });
}

/**
 * 通过待审核的交易编码
 * @param transCodes 交易编码数组
 * @returns void
 */
export function transCodeCheckAgree(transCodes: IDS) {
  return requestClient.putWithMsg<void>(`${Api.checkAgree}/${transCodes}`);
}

/**
 * 拒绝待审核的交易编码
 * @param data 请求参数
 * @returns void
 */
export function transCodeCheckRefuse(data: Partial<TransCodeCheckParams>) {
  return requestClient.putWithMsg<void>(Api.checkRefuse, data);
}

/**
 * 导出待审核的交易编码
 * @param data 请求参数
 * @returns blob
 */
export function transCodeCheckExport(data: Partial<TransCode>) {
  return commonExport(Api.checkExport, data);
}

/**
 * 通过页面
 */

/**
 * 查询审核通过的交易编码列表
 * @param params 参数
 * @returns TransCode[]
 */
export function transCodeCompleteList(params?: TransCodeQuery) {
  return requestClient.get<PageResult<TransCode>>(Api.completeList, { params });
}

/**
 * 查询审核通过的交易编码详情
 * @param transCode 交易编码
 * @returns 交易编码信息
 */
export function transCodeCompleteDetail(transCode: ID) {
  return requestClient.get<TransCode>(`${Api.root}/complete/${transCode}`);
}

/**
 * 导出审核通过的交易编码
 * @param data 请求参数
 * @returns blob
 */
export function transCodeCompleteExport(data: Partial<TransCode>) {
  return commonExport(Api.completeExport, data);
}
