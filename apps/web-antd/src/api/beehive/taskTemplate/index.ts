import type { CheckReport, TaskTemplate, TaskTemplateQuery } from './model';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  deployTask = '/beehive/taskTemplate/deployTask',
  export = '/beehive/taskTemplate/export',
  getCheckReport = '/beehive/taskTemplate/getCheckReport',
  getInstTree = '/beehive/taskTemplate/getCheckInstTree',
  list = '/beehive/taskTemplate/list',
  listRoles = '/system/roleTaskTemplate/listByTaskTemplateId',
  orderedTemplateReports = '/beehive/taskTemplate/orderedTemplateReports',
  root = '/beehive/taskTemplate',
  saveOrderedTaskTemplateReports = '/beehive/taskTemplate/saveOrderedTaskTemplateReports',
  saveRoles = '/system/roleTaskTemplate/saveByTaskTemplateId',
  saveTaskTemplateBanks = '/beehive/taskTemplate/saveTaskTemplateBanks',
  saveTaskTemplateReports = '/beehive/taskTemplate/saveTaskTemplateReports',
}

/**
 * 查询任务模板列表
 */
export function listTaskTemplate(params?: TaskTemplateQuery) {
  return requestClient.get(Api.list, { params });
}

/**
 * 查询任务模板详细
 */
export function getTaskTemplate(ssId: string, taskTemplateId: string) {
  return requestClient.get<TaskTemplate>(
    `${Api.root}/${ssId}/${taskTemplateId}`,
  );
}

/**
 * 新增任务模板
 */
export function addTaskTemplate(data: Partial<TaskTemplate>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改任务模板
 */
export function updateTaskTemplate(data: Partial<TaskTemplate>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除任务模板
 */
export function delTaskTemplate(ssId: string, taskTemplateId: string) {
  return requestClient.deleteWithMsg<void>(
    `${Api.root}/${ssId}/${taskTemplateId}`,
    {
      timeout: 120_000,
    },
  );
}

/**
 * 获取报表列表
 */
export function getCheckReport(params: any) {
  return requestClient.get<CheckReport[]>(Api.getCheckReport, { params });
}

/**
 * 保存任务模板报表关联
 */
export function saveTaskTemplateReports(data: any) {
  return requestClient.postWithMsg<void>(Api.saveTaskTemplateReports, data);
}

/**
 * 发布任务
 */
export function deployTask(data: any) {
  return requestClient.postWithMsg<void>(Api.deployTask, data, {
    timeout: 300_000,
  });
}

/**
 * 保存模板对应的机构信息
 */
export function saveTaskTemplateBanks(data: any) {
  return requestClient.postWithMsg<void>(Api.saveTaskTemplateBanks, data);
}

/**
 * 获取机构树
 */
export function getInstTree(params: any) {
  return requestClient.get<any>(Api.getInstTree, { params });
}

/**
 * 获取任务模板报表顺序
 */
export function getTemplateReportsByOrder(
  ssId: string,
  taskTemplateId: string,
) {
  return requestClient.get<any[]>(Api.orderedTemplateReports, {
    params: { ssId, taskTemplateId },
  });
}

/**
 * 保存任务模板报表顺序
 */
export function saveTemplateReportsOrder(data: any) {
  return requestClient.postWithMsg<void>(
    Api.saveOrderedTaskTemplateReports,
    data,
  );
}

/**
 * 查询任务模板关联的角色
 */
export function listRoleTaskTemplateByTaskTemplateId(taskTemplateId: string) {
  return requestClient.get<any[]>(`${Api.listRoles}/${taskTemplateId}`);
}

/**
 * 保存任务模板关联的角色
 */
export function saveRolesByTaskTemplateId(taskTemplateId: string, data: any[]) {
  return requestClient.postWithMsg<void>(
    `${Api.saveRoles}/${taskTemplateId}`,
    data,
  );
}

/**
 * 导出任务模板
 */
export function exportTaskTemplate(params?: TaskTemplateQuery) {
  return commonExport(Api.export, params ?? {});
}
