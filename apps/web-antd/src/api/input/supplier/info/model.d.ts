/**
 * 供应商信息 接口模型
 */
export interface InputSuppliers {
  /** 主键ID */
  id: number;
  /** 机构简称 */
  instSmpName: string;
  /** 纳税人识别号 */
  taxNo: string;
  /** 联系地址电话 */
  addressandphone: string;
  /** 开户银行账号 */
  bankandaccount: string;
  /** 供应商税号 */
  suppTaxNo: string;
  /** 状态 */
  status: string;
  /** 保留1 */
  reserved1: string;
  /** 保留2 */
  reserved2: string;
  /** 保留3 */
  reserved3: string;
  /** 保留4 */
  reserved4: string;
  /** 保留5 */
  reserved5: string;
  /** 用户 */
  disUser: string;
  /** 操作标识 */
  disOperateFlag: string;
  /** 数据来源 */
  disDataFrom: string;
  /** 编辑锁 */
  disEditLock: string;
  /** 验证状态 */
  disVerifyStatus: string;
  /** 数据日期 */
  disDataDate: string;
  /** 银行ID */
  disBankId: string;
  /** 步骤ID */
  disStepId: string;
  /** 当前步骤 */
  disCurrStep: string;
  /** 修改用户 */
  disModifyUser: string;
  /** 警告状态 */
  disWarnStatus: string;
  /** 状态别名 */
  disStatusAlias: string;
  /** 模板ID */
  disTemplateId: string;
  /** 历史标识 */
  disHistoryFlag: string;
  /** 创建部门 */
  createDept: number;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime: string;
  /** 创建者 */
  createBy: number;
  /** 更新者 */
  updateBy: number;
  /** 备注 */
  remark: string;
}