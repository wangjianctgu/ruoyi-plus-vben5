export namespace TaskManagement {
  /** 任务实例信息 */
  export interface TaskInstanceRecord {
    /** 任务实例ID (可能是 id 或 instanceId) */
    taskInstanceId?: string | number;
    /** 任务模板ID */
    taskTemplateId?: string | number;
    /** 任务模板名称 */
    taskTemplateName?: string;
    /** 数据日期 */
    dataDate?: string;
    /** 任务下发日期 / 开始时间 */
    startTime?: string;
    /** 任务填报日期 / 开始填报时间 */
    startInputTime?: string;
    /** 任务状态 */
    taskStatus?: string;
    /** ssId */
    ssId?: string;
  }

  /** 任务模板简要信息（下拉框使用） */
  export interface TaskTemplateCombo {
    taskTemplateId: string | number;
    taskTemplateName: string;
  }

  /** 查询参数 */
  export interface QueryParams {
    pageNum?: number;
    pageSize?: number;
    taskTemplateId?: string | number;
    ssId?: string;
    dataDate?: string;
    taskStatus?: string;
    orderByColumn?: string;
    isAsc?: string;
  }

  /** 状态变更请求 */
  export interface ChangeStatusParams {
    ssId: string;
    taskTemplateId: string | number;
    dataDate: string;
    taskStatus: string;
  }

  /** 删除请求参数 */
  export interface DeleteParams {
    ssId: string;
    taskTemplateId: string | number;
    dataDate: string;
  }
}
