import type { LdmCustInfo, LdmCustInfoQuery } from './model';
import type { ID, IDS } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  ldmCustInfoList = '/output/ldmCustInfo/list',
  ldmCustInfoExport = '/output/ldmCustInfo/export',
  root = '/output/ldmCustInfo',
}

/**
 * 获取银行客户信息列表
 * @param params 参数
 * @returns LdmCustInfo[]
 */
export function ldmCustInfoList(params?: LdmCustInfoQuery) {
  return requestClient.get<LdmCustInfo[]>(Api.ldmCustInfoList, { params });
}

/**
 * 导出银行客户信息
 * @param data 请求参数
 * @returns blob
 */
export function ldmCustInfoExport(data: Partial<LdmCustInfo>) {
  return commonExport(Api.ldmCustInfoExport, data);
}

/**
 * 查询银行客户信息
 * @param custId 主键
 * @returns 银行客户信息
 */
export function ldmCustInfoDetail(custId: ID) {
  return requestClient.get<LdmCustInfo>(`${Api.root}/${custId}`);
}

/**
 * 银行客户信息新增
 * @param data 参数
 * @returns void
 */
export function ldmCustInfoAdd(data: Partial<LdmCustInfo>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 银行客户信息更新
 * @param data 参数
 * @returns void
 */
export function ldmCustInfoUpdate(data: Partial<LdmCustInfo>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 银行客户信息删除
 * @param custIds 主键数组
 * @returns void
 */
export function ldmCustInfoRemove(custIds: number[]) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${custIds}`);
}