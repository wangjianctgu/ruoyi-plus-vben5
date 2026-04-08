/**
 * 税款所属期实体
 */
export interface InputSkssq {
  /** 购买方纳税人识别号 */
  gmfnsrsbh?: string;
  /** 纳税人名称 */
  nsrmc?: string;
  /** 税款所属期 */
  skssq?: string;
  /** 状态 */
  zt?: string;
  /** 变更失败原因 */
  msg?: string;
  /** 处理人 */
  operateuser?: string;
  /** 备用字段1 */
  reserved1?: string;
  /** 备用字段2 */
  reserved2?: string;
  /** 备用字段3 */
  reserved3?: string;
  /** 备用字段4 */
  reserved4?: string;
  /** 备用字段5 */
  reserved5?: string;
  /** 数据日期 */
  disDataDate?: string;
  /** 银行ID */
  disBankId?: string;
  /** 校验状态 */
  disVerifyStatus?: string;
  /** 警告状态 */
  disWarnStatus?: string;
  /** 操作标识 */
  disOperateFlag?: string;
  /** 数据来源 */
  disDataFrom?: string;
  /** 状态别名 */
  disStatusAlias?: string;
  /** 模板ID */
  disTemplateId?: string;
  /** 历史标识 */
  disHistoryFlag?: string;
  /** 步骤ID */
  disStepId?: string;
  /** 用户 */
  disUser?: string;
  /** 租户编号 */
  tenantId?: string;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
  /** 备注 */
  remark?: string;
}