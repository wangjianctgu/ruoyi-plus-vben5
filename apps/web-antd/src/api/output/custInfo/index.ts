import type {
  CustInfo,
  CustInfoAuthDept,
  CustInfoQuery,
  CustInfoCheckParams,
} from './model';
import type { DeptTree } from '../../system/user/model';
import type { ID, IDS, PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  custInfoList = '/output/custInfo/list',
  custInfoExport = '/output/custInfo/export',
  root = '/output/custInfo',
  editRoot = '/output/custInfo/edit',
  completeRoot = '/output/custInfo/complete',
  editList = '/output/custInfo/edit/list',
  editExport = '/output/custInfo/edit/export',
  checkList = '/output/custInfo/check/list',
  checkAgree = '/output/custInfo/check/checkAgree',
  checkRefuse = '/output/custInfo/check/checkRefuse',
  checkExport = '/output/custInfo/check/export',
  completeList = '/output/custInfo/complete/list',
  completeExport = '/output/custInfo/complete/export',
}

/**
 * 维护页面
 */

/**
 * 获取客户信息列表
 * @param params 参数
 * @returns CustInfo[]
 */
export function custInfoList(params?: CustInfoQuery) {
  return requestClient.get<CustInfo[]>(Api.custInfoList, { params });
}

/**
 * 导出客户信息
 * @param data 请求参数
 * @returns blob
 */
export function custInfoExport(data: Partial<CustInfo>) {
  return commonExport(Api.custInfoExport, data);
}

/**
 * 查询客户信息
 * @param fkzh 购方付款账号
 * @returns 客户信息
 */
export function custInfoDetail(fkzh: ID) {
  return requestClient.get<CustInfo>(`${Api.root}/${fkzh}`);
}

/**
 * 客户信息新增
 * @param data 参数
 * @returns void
 */
export function custInfoAdd(data: Partial<CustInfo>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 客户信息更新
 * @param data 参数
 * @returns void
 */
export function custInfoUpdate(data: Partial<CustInfo>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 客户信息删除
 * @param fkzhs 购方付款账号数组
 * @returns void
 */
export function custInfoRemove(fkzhs: string[]) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${fkzhs}`);
}

/**
 * 编辑页面
 */

/**
 * 查询编辑中的客户信息列表
 * @param params 参数
 * @returns CustInfo[]
 */
export function custInfoEditList(params?: CustInfoQuery) {
  return requestClient.get<CustInfo[]>(Api.editList, { params });
}


/**
 * 查询客户信息
 * @param fkzh 购方付款账号
 * @returns 客户信息
 */
export function custInfoEditDetail(fkzh: ID) {
  return requestClient.get<CustInfo>(`${Api.editRoot}/${fkzh}`);
}

/**
 * 客户信息更新
 * @param data 参数
 * @returns void
 */
export function custInfoEditUpdate(data: Partial<CustInfo>) {
  return requestClient.putWithMsg<void>(Api.editRoot, data);
}

/**
 * 导出编辑中的客户信息
 * @param data 请求参数
 * @returns blob
 */
export function custInfoEditExport(data: Partial<CustInfo>) {
  return commonExport(Api.editExport, data);
}


/**
 * 审核页面
 */

/**
 * 查询待审核的客户信息列表
 * @param params 参数
 * @returns CustInfo[]
 */
export function custInfoCheckList(params?: CustInfoQuery) {
  return requestClient.get<CustInfo[]>(Api.checkList, { params });
}

/**
 * 通过待审核的客户信息
 * @param fkzhs 请求参数
 * @returns blob
 */
export function custInfoCheckAgree(fkzhs: IDS) {
  return requestClient.putWithMsg<void>(`${Api.checkAgree}/${fkzhs}`);
}

/**
 * 拒绝待审核的客户信息
 * @param ids 请求参数
 * @returns blob
 */
export function custInfoCheckRefuse(data: Partial<CustInfoCheckParams>) {
  return requestClient.putWithMsg<void>(Api.checkRefuse, data);
}

/**
 * 导出待审核的客户信息
 * @param data 请求参数
 * @returns blob
 */
export function custInfoCheckExport(data: Partial<CustInfo>) {
  return commonExport(Api.checkExport, data);
}

/**
 * 通过页面
 */

/**
 * 查询审核通过的客户信息列表
 * @param params 参数
 * @returns CustInfo[]
 */
export function custInfoCompleteList(params?: CustInfoQuery) {
  return requestClient.get<CustInfo[]>(Api.completeList, { params });
}

/**
 * 查询客户信息
 * @param fkzh 购方付款账号
 * @returns 客户信息
 */
export function custInfoCompleteDetail(fkzh: ID) {
  return requestClient.get<CustInfo>(`${Api.completeRoot}/${fkzh}`);
}

/**
 * 客户信息更新
 * @param data 参数
 * @returns void
 */
export function custInfoCompleteUpdate(data: Partial<CustInfo>) {
  return requestClient.putWithMsg<void>(Api.completeRoot, data);
}

/**
 * 导出审核通过的客户信息
 * @param data 请求参数
 * @returns blob
 */
export function custInfoCompleteExport(data: Partial<CustInfo>) {
  return commonExport(Api.completeExport, data);
}
