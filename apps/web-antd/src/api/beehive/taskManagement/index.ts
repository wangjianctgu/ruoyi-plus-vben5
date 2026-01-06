import type { TaskManagement } from './model';

import { requestClient } from '#/api/request';

/**
 * 查询任务实例列表
 */
export function getTaskInstances(params: TaskManagement.QueryParams) {
  return requestClient.get<any>('/beehive/taskTemplate/taskInstances', {
    params,
  });
}

/**
 * 查询任务模板列表（用于下拉框）
 */
export function getTaskTemplatesForCombo(ssId: string) {
  return requestClient.get<TaskManagement.TaskTemplateCombo[]>(
    '/beehive/taskTemplate/taskTemplatesForCombo',
    {
      params: { ssId },
    },
  );
}

/**
 * 删除任务实例
 */
export function deleteTaskInstances(
  taskInstanceKeys: TaskManagement.DeleteParams[],
) {
  return requestClient.delete('/beehive/taskTemplate/taskInstances', {
    data: taskInstanceKeys,
    timeout: 120_000,
  });
}

/**
 * 更改任务状态
 */
export function changeTaskStatus(data: TaskManagement.ChangeStatusParams) {
  return requestClient.post('/beehive/taskInstance/changeTaskStatus', data);
}
