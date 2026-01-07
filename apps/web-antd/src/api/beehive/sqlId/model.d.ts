export interface SqlId {
  /** SQL_ID */
  sqlId?: number | string;
  /** SQL简称 */
  sqlShortName: string;
  /** SQL描述 */
  sqlDesc: string;
  /** SELECT子句 */
  sqlSelectInit: string;
  /** SQL详情 */
  sqlSelectDetail: string;
  /** SQL主体 */
  sqlBody: string;
  /** GROUP子句 */
  sqlGroupInit?: string;
  /** SQL默认ID */
  sqlDetailId?: string;
  /** sql公式类型 */
  sqlSubject: string;
  /** sql用途:M-公式计算,D-明细追溯 */
  sqlUseage: string;
  /** 外部数据源名 */
  outDsName?: string;
  /** 创建者 */
  createBy?: string;
  /** 创建时间 */
  createTime?: string;
  /** 更新者 */
  updateBy?: string;
  /** 更新时间 */
  updateTime?: string;
  /** 备注 */
  remark?: string;
}

export interface SqlIdQuery {
  pageNum?: number;
  pageSize?: number;
  sqlId?: string;
  sqlShortName?: string;
  sqlSubject?: string;
}
