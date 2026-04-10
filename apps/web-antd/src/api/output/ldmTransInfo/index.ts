import type { LdmTransInfo, LdmTransInfoQuery } from './model';
import type { ID, IDS } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  ldmTransInfoList = '/output/ldmTransInfo/list',
  ldmTransInfoExport = '/output/ldmTransInfo/export',
  root = '/output/ldmTransInfo',
}

/**
 * 获取银行交易流水信息列表
 * @param params 参数
 * @returns LdmTransInfo[]
 */
export function ldmTransInfoList(params?: LdmTransInfoQuery) {
  return requestClient.get<LdmTransInfo[]>(Api.ldmTransInfoList, { params });
}

/**
 * 导出银行交易流水信息
 * @param data 请求参数
 * @returns blob
 */
export function ldmTransInfoExport(data: Partial<LdmTransInfo>) {
  return commonExport(Api.ldmTransInfoExport, data);
}

/**
 * 查询银行交易流水信息
 * @param transId 主键
 * @returns 银行交易流水信息
 */
export function ldmTransInfoDetail(transId: ID) {
  return requestClient.get<LdmTransInfo>(`${Api.root}/${transId}`);
}

/**
 * 银行交易流水信息新增
 * @param data 参数
 * @returns void
 */
export function ldmTransInfoAdd(data: Partial<LdmTransInfo>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 银行交易流水信息更新
 * @param data 参数
 * @returns void
 */
export function ldmTransInfoUpdate(data: Partial<LdmTransInfo>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 银行交易流水信息删除
 * @param transIds 主键数组
 * @returns void
 */
export function ldmTransInfoRemove(transIds: number[]) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${transIds}`);
}