export namespace BatchInfo {
  /**
   * 批处理记录
   */
  export interface BatchRecord {
    batchId: string;
    ssId: string;
    owner: string;
    startMode: string;
    startTime: string;
    endTime: string;
    taskTemplateId: string;
    taskTemplateName?: string;
    dataDate: string;
    operates: string;
    totalOperates: number;
    finishOperates: number;
    errorOperates: string; // 后端返回的是带HTML标签的字符串，例如 "<span style='color:red;'>10</span>"
    finishPercent: string;
    host: string;
    port: string;
    threadId: string;
    runFlag: string;
    banks: string;
    reports: string;
    remark: string;
  }

  /**
   * 批处理错误记录
   */
  export interface BatchErrorRecord {
    batchId: string;
    errorTime: string;
    threadId: string;
    dataDate: string;
    bankId: string;
    reportId: string;
    operate: string;
    errorMsg: string;
  }

  /**
   * 监控数据项
   */
  export interface MonitorItem {
    id: string;
    name: string;
    status: string;
    startTime?: string;
    endTime?: string;
    children?: MonitorItem[];
  }

  /**
   * 查询参数
   */
  export interface QueryParams {
    start: number;
    limit: number;
    ssId: string;
    taskTemplateId?: string;
    dataDate?: string;
    startMode?: string;
  }

  /**
   * 错误查询参数
   */
  export interface ErrorQueryParams {
    pageNum: number;
    pageSize: number;
    batchId: string;
  }
}
