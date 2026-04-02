import type {
  CollectTaskDetailVo,
  CollectTaskVo,
  CreateCollectTaskBo,
  CreateCollectTaskResultVo,
  RiskQueryBo,
} from './model';

import type { PageQuery } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  root = '/input/collect/tasks',
}

/**
 * 分页查询归集任务
 * @param params 查询参数
 * @returns CollectTaskVo[]
 */
export function collectTaskList(params?: PageQuery) {
  return requestClient.get<CollectTaskVo[]>(Api.root, { params });
}

/**
 * 查询归集任务详情
 * @param taskNo 任务编号
 * @returns CollectTaskDetailVo
 */
export function collectTaskDetail(taskNo: string) {
  return requestClient.get<CollectTaskDetailVo>(`${Api.root}/${taskNo}`);
}

/**
 * 创建归集任务
 * @param data 创建参数
 * @returns CreateCollectTaskResultVo
 */
export function collectTaskCreate(data: CreateCollectTaskBo) {
  return requestClient.postWithMsg<CreateCollectTaskResultVo>(Api.root, data);
}

/**
 * 重试归集任务
 * @param taskNo 任务编号
 */
export function collectTaskRetry(taskNo: string) {
  return requestClient.postWithMsg<void>(`${Api.root}/${taskNo}/retry`);
}

/**
 * 取消归集任务
 * @param taskNo 任务编号
 */
export function collectTaskCancel(taskNo: string) {
  return requestClient.postWithMsg<void>(`${Api.root}/${taskNo}/cancel`);
}

/**
 * 风险信息查询
 * @param data 查询参数
 */
export function fetchRiskInfo(data: RiskQueryBo) {
  return requestClient.postWithMsg<void>(`${Api.root}/risk-query`, data);
}
