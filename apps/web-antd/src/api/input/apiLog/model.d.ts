/**
 * 进项税局调用日志视图对象
 */
export interface InputApiLogVo {
  id: number;
  /** 模块编码 */
  moduleCode: string;
  /** 请求服务提供方 */
  requestServer: string;
  /** 请求接口编码 */
  requestType: string;
  /** 请求地址 */
  requestAddr: string;
  /** 本机IP */
  localIp: string;
  /** 纳税人识别号 */
  taxpayerNo: string;
  /** 请求时间 */
  requestTime: string;
  /** 响应时间 */
  responseTime: string;
  /** 请求状态（200/500/503） */
  requestStatus: string;
  /** 请求耗时（毫秒） */
  requestCostMs: number;
  /** 请求描述 */
  requestDesc: string;
  /** 耗时日志 */
  stopwatchLog: string;
  /** 请求数据 */
  requestData: string;
  /** 响应数据 */
  responseData: string;
  /** 机构ID */
  bankId: string;
  /** 数据日期 */
  dataDate: string;
  /** 备注 */
  remark: string;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime: string;
}
