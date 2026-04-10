import type { OutputBillData, OutputBillDataQuery } from './model';
import type { ID, IDS } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  outputBillDataList = '/output/billdata/list',
  outputBillDataExport = '/output/billdata/export',
  root = '/output/billdata',
}

/**
 * 获取单据信息管理列表
 * @param params 参数
 * @returns OutputBillData[]
 */
export function outputBillDataList(params?: OutputBillDataQuery) {
  return requestClient.get<OutputBillData[]>(Api.outputBillDataList, { params });
}

/**
 * 导出单据信息管理
 * @param data 请求参数
 * @returns blob
 */
export function outputBillDataExport(data: Partial<OutputBillData>) {
  return commonExport(Api.outputBillDataExport, data);
}

/**
 * 查询单据信息管理
 * @param ddh 主键
 * @returns 单据信息管理
 */
export function outputBillDataDetail(ddh: ID) {
  return requestClient.get<OutputBillData>(`${Api.root}/${ddh}`);
}

/**
 * 单据信息管理新增
 * @param data 参数
 * @returns void
 */
export function outputBillDataAdd(data: Partial<OutputBillData>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 单据信息管理更新
 * @param data 参数
 * @returns void
 */
export function outputBillDataUpdate(data: Partial<OutputBillData>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 单据信息管理删除
 * @param ddhs 主键数组
 * @returns void
 */
export function outputBillDataRemove(ddhs: string[]) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ddhs}`);
}