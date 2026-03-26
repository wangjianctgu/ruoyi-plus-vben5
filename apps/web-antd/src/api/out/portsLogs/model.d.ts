import type { PageQuery } from '#/api/common';

/**
 * @description: 接口日志接口
 */
export interface PortsLogs {
  /**
   * 日志ID
   */
  plId: string;

  /**
   * 销方纳税人识别号
   */
  reqserialno: string;

  /**
   * 接口名称
   */
  pordName: string;

  /**
   * 接口方法名称
   */
  pordMethod: string;

  /**
   * 请求报文
   */
  requestMessage: string;

  /**
   * 返回报文
   */
  returnMessage: string;

  /**
   * 操作日期
   */
  operationDate: string;

  /**
   * 创建者
   */
  createBy: string;

  /**
   * 创建时间
   */
  createTime: string;

  /**
   * 更新者
   */
  updateBy: string;

  /**
   * 更新时间
   */
  updateTime: string;

  /**
   * 备注
   */
  remark: string;
}

export interface PortsLogsQuery extends PageQuery {
  /**
   * 销方纳税人识别号
   */
  reqserialno?: string;

  /**
   * 接口名称
   */
  pordName?: string;

  /**
   * 接口方法名称
   */
  pordMethod?: string;

  /**
   * 请求报文
   */
  requestMessage?: string;

  /**
   * 返回报文
   */
  returnMessage?: string;

  /**
   * 操作日期
   */
  operationDate?: string;
}