/**
 * 归集任务 接口模型
 */

/** 归集任务列表 */
export interface CollectTaskVo {
  /** 任务编号 */
  taskNo: string;
  /** 请求编号 */
  requestNo: string;
  /** 纳税人识别号 */
  taxpayerNo: string;
  /** 纳税人名称 */
  taxpayerName: string;
  /** 发票类型 */
  billType: string;
  /** 归集开始日期 */
  startDate: string;
  /** 归集结束日期 */
  endDate: string;
  /** 归集类型 */
  collectType: string;
  /** 任务状态 */
  taskStatus: string;
  /** 当前处理包序号 */
  currentPackageNo: number;
  /** 总包数 */
  packageCount: number;
  /** 总记录数 */
  totalCount: number;
  /** 成功数 */
  successCount: number;
  /** 失败数 */
  failCount: number;
  /** 失败原因 */
  failureReason: string;
  /** 下次执行时间 */
  nextExecuteTime: string;
  /** 提交时间 */
  submitTime: string;
  /** 完成时间 */
  finishTime: string;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime: string;
}

/** 归集任务详情 */
export interface CollectTaskDetailVo extends CollectTaskVo {
  /** 幂等键 */
  idempotentKey: string;
  /** 乐企流水号 */
  lqLsh: string;
  /** 已轮询次数 */
  pollCount: number;
  /** 最大轮询次数 */
  maxPollCount: number;
  /** 最后一次业务码 */
  lastCode: string;
  /** 最后一次响应消息 */
  lastMessage: string;
  /** 最后一次请求报文 */
  requestJson: string;
  /** 最后一次响应报文 */
  responseJson: string;
}

/** 创建归集任务参数 */
export interface CreateCollectTaskBo {
  /** 纳税人识别号（taxpayerNo 与 instId 二选一） */
  taxpayerNo?: string;
  /** 机构ID列表（逗号分隔，taxpayerNo 与 instId 二选一） */
  instId?: string;
  /** 归集类型（BATCH/INCREMENTAL） */
  collectType: string;
  /** 开始日期（yyyy-MM-dd） */
  startDate: string;
  /** 结束日期（yyyy-MM-dd） */
  endDate?: string;
  /** 发票类型列表 */
  billTypes?: string[];
  /** 是否强制重试重复任务 */
  forceRetry?: boolean;
}

/** 风险信息查询参数 */
export interface RiskQueryBo {
  /** 机构ID列表（逗号分隔） */
  instId: string;
  /** 发票类型 */
  billType?: string;
  /** 开始日期（yyyy-MM-dd） */
  startDate: string;
  /** 结束日期（yyyy-MM-dd） */
  endDate: string;
}

/** 创建归集任务响应 */
export interface CreateCollectTaskResultVo {
  /** 请求编号 */
  requestNo: string;
  /** 实际创建任务数 */
  createdTaskCount: number;
  /** 新创建或复位成功的任务编号列表 */
  taskNos: string[];
  /** 重复任务编号列表 */
  duplicatedTaskNos: string[];
}

/** 归集任务查询参数 */
export interface CollectTaskQuery {
  /** 请求编号 */
  requestNo?: string;
  /** 任务状态 */
  taskStatus?: string;
  /** 纳税人识别号 */
  taxpayerNo?: string;
  /** 归集类型 */
  collectType?: string;
}
