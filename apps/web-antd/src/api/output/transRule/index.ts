import type { TransRule, TransRuleQuery, TransRuleCheckParams } from './model';
import type { ID, IDS, PageResult } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  transRuleList = '/output/transRule/list',
  transRuleExport = '/output/transRule/export',
  root = '/output/transRule',
  editList = '/output/transRule/edit/list',
  editExport = '/output/transRule/edit/export',
  checkList = '/output/transRule/check/list',
  checkAgree = '/output/transRule/check/checkAgree',
  checkRefuse = '/output/transRule/check/checkRefuse',
  checkExport = '/output/transRule/check/export',
  completeList = '/output/transRule/complete/list',
  completeExport = '/output/transRule/complete/export',
}

/**
 * 维护页面
 */

/**
 * 获取交易规则列表
 * @param params 参数
 * @returns TransRule[]
 */
export function transRuleList(params?: TransRuleQuery) {
  return requestClient.get<PageResult<TransRule>>(Api.transRuleList, {
    params,
  });
}

/**
 * 导出交易规则
 * @param data 请求参数
 * @returns blob
 */
export function transRuleExport(data: Partial<TransRule>) {
  return commonExport(Api.transRuleExport, data);
}

/**
 * 查询交易规则详情
 * @param transRuleId 交易规则ID
 * @returns 交易规则信息
 */
export function transRuleDetail(transRuleId: ID) {
  return requestClient.get<TransRule>(`${Api.root}/${transRuleId}`);
}

/**
 * 新增交易规则
 * @param data 参数
 * @returns void
 */
export function transRuleAdd(data: Partial<TransRule>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 更新交易规则
 * @param data 参数
 * @returns void
 */
export function transRuleUpdate(data: Partial<TransRule>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除交易规则
 * @param transRuleIds 交易规则ID数组
 * @returns void
 */
export function transRuleRemove(transRuleIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${transRuleIds}`);
}

/**
 * 编辑页面
 */

/**
 * 查询编辑中的交易规则列表
 * @param params 参数
 * @returns TransRule[]
 */
export function transRuleEditList(params?: TransRuleQuery) {
  return requestClient.get<PageResult<TransRule>>(Api.editList, { params });
}

/**
 * 查询编辑中的交易规则详情
 * @param transRuleId 交易规则ID
 * @returns 交易规则信息
 */
export function transRuleEditDetail(transRuleId: ID) {
  return requestClient.get<TransRule>(`${Api.root}/edit/${transRuleId}`);
}

/**
 * 更新编辑中的交易规则
 * @param data 参数
 * @returns void
 */
export function transRuleEditUpdate(data: Partial<TransRule>) {
  return requestClient.putWithMsg<void>(`${Api.root}/edit`, data);
}

/**
 * 导出编辑中的交易规则
 * @param data 请求参数
 * @returns blob
 */
export function transRuleEditExport(data: Partial<TransRule>) {
  return commonExport(Api.editExport, data);
}

/**
 * 审核页面
 */

/**
 * 查询待审核的交易规则列表
 * @param params 参数
 * @returns TransRule[]
 */
export function transRuleCheckList(params?: TransRuleQuery) {
  return requestClient.get<PageResult<TransRule>>(Api.checkList, { params });
}

/**
 * 通过待审核的交易规则
 * @param transRuleIds 交易规则ID数组
 * @returns void
 */
export function transRuleCheckAgree(transRuleIds: IDS) {
  return requestClient.putWithMsg<void>(`${Api.checkAgree}/${transRuleIds}`);
}

/**
 * 拒绝待审核的交易规则
 * @param data 请求参数
 * @returns void
 */
export function transRuleCheckRefuse(data: Partial<TransRuleCheckParams>) {
  return requestClient.putWithMsg<void>(Api.checkRefuse, data);
}

/**
 * 导出待审核的交易规则
 * @param data 请求参数
 * @returns blob
 */
export function transRuleCheckExport(data: Partial<TransRule>) {
  return commonExport(Api.checkExport, data);
}

/**
 * 通过页面
 */

/**
 * 查询审核通过的交易规则列表
 * @param params 参数
 * @returns TransRule[]
 */
export function transRuleCompleteList(params?: TransRuleQuery) {
  return requestClient.get<PageResult<TransRule>>(Api.completeList, { params });
}

/**
 * 查询审核通过的交易规则详情
 * @param transRuleId 交易规则ID
 * @returns 交易规则信息
 */
export function transRuleCompleteDetail(transRuleId: ID) {
  return requestClient.get<TransRule>(`${Api.root}/complete/${transRuleId}`);
}

/**
 * 导出审核通过的交易规则
 * @param data 请求参数
 * @returns blob
 */
export function transRuleCompleteExport(data: Partial<TransRule>) {
  return commonExport(Api.completeExport, data);
}
