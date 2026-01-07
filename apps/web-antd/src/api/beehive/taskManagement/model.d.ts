export namespace TaskManagement {
  /** 任务实例信息 */
  export interface TaskInstanceRecord {
    /** 子系统ID */
    ssId: string;
    /** 任务模板ID */
    taskTemplateId: string;
    /** 数据日期 */
    dataDate: string;
    /** 任务状态 */
    taskStatus?: string;
    /** 启动用户 */
    startUser?: string;
    /** 启动时间 / 任务下发日期 */
    startTime?: string;
    /** 开始填报时间 / 任务填报日期 */
    startInputTime?: string;
    /** 内部截止时间 */
    innerDeadline?: string;
    /** 顾问/咨询人 */
    consultant?: string;
    /** 状态1 */
    status1?: string;
    /** 状态2 */
    status2?: string;
    /** 取消时间 */
    cancelTime?: string;
    /** 系统报送截止时间 */
    sysRepDeadline?: string;
    /** 系统审核截止时间 */
    sysAudDeadline?: string;
    /** 任务模板名称 (通常联合查询返回) */
    taskTemplateName?: string;
  }

  /** 任务模板简要信息（下拉框使用） */
  export interface TaskTemplateCombo {
    ssId: string;
    taskTemplateId: string;
    taskTemplateName: string;
    taskFrequence: string;
    summaryTypeId: string;
  }

  /** 查询参数 */
  export interface QueryParams {
    pageNum?: number;
    pageSize?: number;
    ssId?: string;
    taskTemplateId?: string;
    dataDate?: string;
    taskStatus?: string;
    orderByColumn?: string;
    isAsc?: string;
  }

  /** 状态变更请求 */
  export interface ChangeStatusParams {
    ssId: string;
    taskTemplateId: string;
    dataDate: string;
    taskStatus: string;
  }

  /** 删除请求参数 */
  export interface DeleteParams {
    ssId: string;
    taskTemplateId: string;
    dataDate: string;
  }
}
