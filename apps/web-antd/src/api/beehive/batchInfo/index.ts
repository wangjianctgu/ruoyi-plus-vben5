import type { BatchInfo } from './model';

import { requestClient } from '#/api/request';

/**
 * 获取子系统ID
 */
export const SUBSYSTEM_ID = 'R1104';

/**
 * 查询批处理信息列表
 */
export function listBatchInfo(params: BatchInfo.QueryParams) {
  return requestClient.get<{
    batchInfos: BatchInfo.BatchRecord[];
    total: number;
  }>('/beehive/batchInfo/getBatchInfos', { params });
}

/**
 * 删除批处理信息
 */
export function deleteBatchInfo(data: { delKey: string; ssid: string }) {
  return requestClient.postWithMsg('/beehive/batchInfo/delBatchInfo', data);
}

/**
 * 停止批处理
 */
export function stopBatch(batchId: string) {
  return requestClient.postWithMsg(`/beehive/batchInfo/stopBatch/${batchId}`);
}

/**
 * 获取批处理错误信息
 */
export function getBatchErrors(params: BatchInfo.ErrorQueryParams) {
  return requestClient.get<{
    rows: BatchInfo.BatchErrorRecord[];
    total: number;
  }>('/beehive/batchInfo/errors', { params });
}

/**
 * 获取批处理监控详情数据
 */
export function getBatchDetailsData(batchId: string) {
  return requestClient.get<BatchInfo.MonitorItem[]>(
    '/beehive/batchInfo/batchDetailsData',
    { params: { batchId } },
  );
}

/**
 * 获取任务实例列表
 */
export function getTaskInstances(ssId: string) {
  return requestClient.get<any[]>('/beehive/dataFill/taskInstances', {
    params: { ssId },
  });
}
