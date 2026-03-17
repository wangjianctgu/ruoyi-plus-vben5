import type { BatchInfo } from './model';

import { requestClient } from '#/api/request';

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
    {
      params: { batchId },
      isTransformResponse: false,
    },
  );
}

/**
 * 获取任务模板下拉选项
 */
export async function getTaskTemplatesForCombo(ssId: string) {
  const taskInstances = await requestClient.get<
    Array<{ taskId?: string; taskName?: string; taskTemplateId?: string }>
  >('/beehive/dataFill/taskInstances', {
    params: { ssId },
    isTransformResponse: false,
  });

  const templateMap = new Map<
    string,
    { taskTemplateId: string; taskTemplateName: string }
  >();

  for (const item of taskInstances ?? []) {
    const taskTemplateId = item.taskTemplateId?.trim();
    if (!taskTemplateId || templateMap.has(taskTemplateId)) {
      continue;
    }

    const taskTemplateName =
      item.taskName?.split('|')[0]?.trim() || taskTemplateId;

    templateMap.set(taskTemplateId, {
      taskTemplateId,
      taskTemplateName,
    });
  }

  return [...templateMap.values()];
}
