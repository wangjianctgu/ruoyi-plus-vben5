import type {
  TransInfo,
  TransInfoQuery,
  TransInfoMarkParams,
  TransInfoApplyMergeParams,
  TransInfoApplySplitParams,
  TransInfoCheckRefuseParams,
} from './model';
import type { ID, IDS } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  // 维护页面
  transInfoList = '/output/transInfo/list',
  transInfoExport = '/output/transInfo/export',
  transInfoRoot = '/output/transInfo',
  transInfoImport = '/output/transInfo/editImport',
  transInfoSyn = '/output/transInfo/syn',
  transInfoBulkEdit = '/output/transInfo/bulkedit',

  // 编辑页面
  editList = '/output/transInfo/edit/list',
  editRoot = '/output/transInfo/edit',
  editExport = '/output/transInfo/edit/export',

  // 审核页面
  checkList = '/output/transInfo/check/list',
  checkRoot = '/output/transInfo/check',
  checkAgree = '/output/transInfo/check/checkAgree',
  checkRefuse = '/output/transInfo/check/checkRefuse',
  checkExport = '/output/transInfo/check/export',

  // 完成页面
  completeList = '/output/transInfo/complete/list',
  completeRoot = '/output/transInfo/complete',
  completeExport = '/output/transInfo/complete/export',

  // 开票申请页面
  applyList = '/output/transInfo/apply/list',
  applyRoot = '/output/transInfo/apply',
  applyExport = '/output/transInfo/apply/export',
  applySingle = '/output/transInfo/apply/applySingle',
  applyMerge = '/output/transInfo/apply/applyMerge',
  applySplit = '/output/transInfo/apply/applySplit',

  // 历史记录页面
  hisList = '/output/transInfo/his/list',
  hisRoot = '/output/transInfo/his',
  hisExport = '/output/transInfo/his/export',
  hisRemove = '/output/transInfo/his/remove',

  // 标记页面
  markList = '/output/transInfo/mark/list',
  markRoot = '/output/transInfo/mark',
  markExport = '/output/transInfo/mark/export',
  marking = '/output/transInfo/mark/marking',

  // 红冲页面
  redflushList = '/output/transInfo/redflush/list',
  redflushRoot = '/output/transInfo/redflush',
  redflushExport = '/output/transInfo/redflush/export',
}

/**
 * 维护页面
 */

/**
 * 查询交易流水信息列表
 * @param params 参数
 * @returns TransInfo[]
 */
export function transInfoList(params?: TransInfoQuery) {
  return requestClient.get<TransInfo[]>(Api.transInfoList, { params });
}

/**
 * 导出交易流水信息
 * @param data 请求参数
 * @returns blob
 */
export function transInfoExport(data: Partial<TransInfo>) {
  return commonExport(Api.transInfoExport, data);
}

/**
 * 查询交易流水信息
 * @param jylsh 交易流水号
 * @returns 交易流水信息
 */
export function transInfoDetail(jylsh: ID) {
  return requestClient.get<TransInfo>(`${Api.transInfoRoot}/${jylsh}`);
}

/**
 * 新增交易流水信息
 * @param data 参数
 * @returns void
 */
export function transInfoAdd(data: Partial<TransInfo>) {
  return requestClient.postWithMsg<void>(Api.transInfoRoot, data);
}

/**
 * 修改交易流水信息
 * @param data 参数
 * @returns void
 */
export function transInfoUpdate(data: Partial<TransInfo>) {
  return requestClient.putWithMsg<void>(Api.transInfoRoot, data);
}

/**
 * 批量修改交易流水信息
 * @param data 参数
 * @returns void
 */
export function transInfoBulkEdit(data: Partial<TransInfo>[]) {
  return requestClient.putWithMsg<void>(Api.transInfoBulkEdit, data);
}

/**
 * 删除交易流水信息
 * @param jylshs 交易流水号数组
 * @returns void
 */
export function transInfoRemove(jylshs: string[]) {
  return requestClient.deleteWithMsg<void>(`${Api.transInfoRoot}/${jylshs}`);
}

/**
 * 导入交易流水信息
 * @param data 参数
 * @returns void
 */
export function transInfoImport(data: FormData) {
  return requestClient.postWithMsg<void>(Api.transInfoImport, data);
}

/**
 * 同步交易流水信息列表
 * @param params 参数
 * @returns void
 */
export function transInfoSyn(params?: TransInfoQuery) {
  return requestClient.put<void>(Api.transInfoSyn, { params, timeout: 1200000 });
}

/**
 * 编辑页面
 */

/**
 * 查询编辑中的交易流水信息列表
 * @param params 参数
 * @returns TransInfo[]
 */
export function transInfoEditList(params?: TransInfoQuery) {
  return requestClient.get<TransInfo[]>(Api.editList, { params });
}

/**
 * 查询编辑中的交易流水信息
 * @param jylsh 交易流水号
 * @returns 交易流水信息
 */
export function transInfoEditDetail(jylsh: ID) {
  return requestClient.get<TransInfo>(`${Api.editRoot}/${jylsh}`);
}

/**
 * 修改编辑中的交易流水信息
 * @param data 参数
 * @returns void
 */
export function transInfoEditUpdate(data: Partial<TransInfo>) {
  return requestClient.putWithMsg<void>(Api.editRoot, data);
}

/**
 * 导出编辑中的交易流水信息
 * @param data 请求参数
 * @returns blob
 */
export function transInfoEditExport(data: Partial<TransInfo>) {
  return commonExport(Api.editExport, data);
}

/**
 * 审核页面
 */

/**
 * 查询待审核的交易流水信息列表
 * @param params 参数
 * @returns TransInfo[]
 */
export function transInfoCheckList(params?: TransInfoQuery) {
  return requestClient.get<TransInfo[]>(Api.checkList, { params });
}

/**
 * 查询待审核的交易流水信息
 * @param jylsh 交易流水号
 * @returns 交易流水信息
 */
export function transInfoCheckDetail(jylsh: ID) {
  return requestClient.get<TransInfo>(`${Api.checkRoot}/${jylsh}`);
}

/**
 * 审核通过待审核的交易流水信息
 * @param jylshs 交易流水号数组
 * @returns void
 */
export function transInfoCheckAgree(jylshs: IDS) {
  return requestClient.putWithMsg<void>(`${Api.checkAgree}/${jylshs}`);
}

/**
 * 审核拒绝待审核的交易流水信息
 * @param data 请求参数
 * @returns void
 */
export function transInfoCheckRefuse(data: Partial<TransInfoCheckRefuseParams>) {
  return requestClient.putWithMsg<void>(Api.checkRefuse, data);
}

/**
 * 导出待审核的交易流水信息
 * @param data 请求参数
 * @returns blob
 */
export function transInfoCheckExport(data: Partial<TransInfo>) {
  return commonExport(Api.checkExport, data);
}

/**
 * 完成页面
 */

/**
 * 查询审核完成的交易流水信息列表
 * @param params 参数
 * @returns TransInfo[]
 */
export function transInfoCompleteList(params?: TransInfoQuery) {
  return requestClient.get<TransInfo[]>(Api.completeList, { params });
}

/**
 * 查询审核完成的交易流水信息
 * @param jylsh 交易流水号
 * @returns 交易流水信息
 */
export function transInfoCompleteDetail(jylsh: ID) {
  return requestClient.get<TransInfo>(`${Api.completeRoot}/${jylsh}`);
}

/**
 * 修改审核完成的交易流水信息
 * @param data 参数
 * @returns void
 */
export function transInfoCompleteUpdate(data: Partial<TransInfo>) {
  return requestClient.putWithMsg<void>(Api.completeRoot, data);
}

/**
 * 导出审核完成的交易流水信息
 * @param data 请求参数
 * @returns blob
 */
export function transInfoCompleteExport(data: Partial<TransInfo>) {
  return commonExport(Api.completeExport, data);
}

/**
 * 开票申请页面
 */

/**
 * 查询开票申请的交易流水信息列表
 * @param params 参数
 * @returns TransInfo[]
 */
export function transInfoApplyList(params?: TransInfoQuery) {
  return requestClient.get<TransInfo[]>(Api.applyList, { params });
}

/**
 * 查询开票申请的交易流水信息
 * @param jylsh 交易流水号
 * @returns 交易流水信息
 */
export function transInfoApplyDetail(jylsh: ID) {
  return requestClient.get<TransInfo>(`${Api.applyRoot}/${jylsh}`);
}

/**
 * 单笔开票-开票申请的交易流水信息
 * @param jylsh 交易流水号
 * @returns void
 */
export function transInfoApplySingle(jylsh: ID) {
  return requestClient.putWithMsg<void>(`${Api.applySingle}/${jylsh}`);
}

/**
 * 合并开票-开票申请的交易流水信息
 * @param data 请求参数
 * @returns void
 */
export function transInfoApplyMerge(data: Partial<TransInfoApplyMergeParams>) {
  return requestClient.putWithMsg<void>(Api.applyMerge, data);
}

/**
 * 拆分开票-开票申请的交易流水信息
 * @param data 请求参数
 * @returns void
 */
export function transInfoApplySplit(data: Partial<TransInfoApplySplitParams>) {
  return requestClient.putWithMsg<void>(Api.applySplit, data);
}

/**
 * 导出开票申请的交易流水信息
 * @param data 请求参数
 * @returns blob
 */
export function transInfoApplyExport(data: Partial<TransInfo>) {
  return commonExport(Api.applyExport, data);
}

/**
 * 历史记录页面
 */

/**
 * 查询历史交易流水信息列表
 * @param params 参数
 * @returns TransInfo[]
 */
export function transInfoHisList(params?: TransInfoQuery) {
  return requestClient.get<TransInfo[]>(Api.hisList, { params });
}

/**
 * 查询历史交易流水信息
 * @param jylsh 交易流水号
 * @returns 交易流水信息
 */
export function transInfoHisDetail(jylsh: ID) {
  return requestClient.get<TransInfo>(`${Api.hisRoot}/${jylsh}`);
}

/**
 * 移至主表开票的交易流水信息
 * @param jylshs 交易流水号数组
 * @returns void
 */
export function transInfoHisRemove(jylshs: IDS) {
  return requestClient.putWithMsg<void>(`${Api.hisRemove}/${jylshs}`);
}

/**
 * 导出历史交易流水信息
 * @param data 请求参数
 * @returns blob
 */
export function transInfoHisExport(data: Partial<TransInfo>) {
  return commonExport(Api.hisExport, data);
}

/**
 * 标记页面
 */

/**
 * 查询标记的交易流水信息列表
 * @param params 参数
 * @returns TransInfo[]
 */
export function transInfoMarkList(params?: TransInfoQuery) {
  return requestClient.get<TransInfo[]>(Api.markList, { params });
}

/**
 * 查询标记的交易流水信息
 * @param jylsh 交易流水号
 * @returns 交易流水信息
 */
export function transInfoMarkDetail(jylsh: ID) {
  return requestClient.get<TransInfo>(`${Api.markRoot}/${jylsh}`);
}

/**
 * 标记交易流水信息
 * @param data 请求参数
 * @returns void
 */
export function transInfoMarking(data: Partial<TransInfoMarkParams>) {
  return requestClient.postWithMsg<void>(Api.marking, data);
}

/**
 * 导出标记的交易流水信息
 * @param data 请求参数
 * @returns blob
 */
export function transInfoMarkExport(data: Partial<TransInfo>) {
  return commonExport(Api.markExport, data);
}

/**
 * 红冲页面
 */

/**
 * 查询已红冲的交易流水信息列表
 * @param params 参数
 * @returns TransInfo[]
 */
export function transInfoRedflushList(params?: TransInfoQuery) {
  return requestClient.get<TransInfo[]>(Api.redflushList, { params });
}

/**
 * 查询已红冲的交易流水信息
 * @param jylsh 交易流水号
 * @returns 交易流水信息
 */
export function transInfoRedflushDetail(jylsh: ID) {
  return requestClient.get<TransInfo>(`${Api.redflushRoot}/${jylsh}`);
}

/**
 * 导出已红冲的交易流水信息
 * @param data 请求参数
 * @returns blob
 */
export function transInfoRedflushExport(data: Partial<TransInfo>) {
  return commonExport(Api.redflushExport, data);
}