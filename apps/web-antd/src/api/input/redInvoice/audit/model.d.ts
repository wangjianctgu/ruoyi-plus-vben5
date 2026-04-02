export interface InputRedInvoiceAudit {
  /** 红字确认单UUID */
  uuid: string;
  /** 红字发票信息确认单编号 */
  hzfpxxqrdbh: string;
  /** 录入方身份 */
  lrfsf: string;
  /** 销售方纳税人识别号 */
  xsfnsrsbh: string;
  /** 销售方纳税人名称 */
  xsfmc: string;
  /** 购买方纳税人识别号 */
  gmfnsrsbh: string;
  /** 购买方名称 */
  gmfmc: string;
  /** 蓝字发票代码 */
  lzfpdm: string;
  /** 蓝字发票号码 */
  lzfphm: string;
  /** 蓝字发票纸质发票号码 */
  lzfpzzfphm: string;
  /** 数据来源 0:红字确认单列表 1:红冲申请 */
  datasource: string;
  /** 是否纸质发票标志 */
  sfzzfpbz: string;
  /** 蓝子发票开票日期 */
  lzkprq: string;
  /** 蓝子发票合计金额 */
  lzhjje: number;
  /** 蓝子发票合金税额 */
  lzhjse: number;
  /** 蓝子发票票种代码 */
  lzfppzdm: string;
  /** 蓝子发票特定要素类型代码 */
  lzfptdyslxdm: string;
  /** 红字冲销金额 */
  hzcxje: number;
  /** 红字冲销税额 */
  hzcxse: number;
  /** 红字确认单明细数量 */
  hzqrdmxsl: number;
  /** 红字发票冲红原因代码 */
  chyydm: string;
  /** 红字确认信息状态代码 */
  hzqrxxztdm: string;
  /** 确认日期 */
  qrrq: string;
  /** 已开具红字发票标志 */
  ykjhzfpbz: string;
  /** 红字发票号码 */
  hzfphm: string;
  /** 红字开票日期 */
  hzkprq: string;
  /** 有效标志 */
  yxbz: string;
  /** 录入日期 */
  lrrq: string;
  /** 备用字段1 */
  reserved1: string;
  /** 备用字段2 */
  reserved2: string;
  /** 备用字段3 */
  reserved3: string;
  /** 备用字段4 */
  reserved4: string;
  /** 备用字段5 */
  reserved5: string;
  /** 数据日期 */
  disDataDate: string;
  /** 银行ID */
  disBankId: string;
  /** 验证状态 */
  disVerifyStatus: string;
  /** 警告状态 */
  disWarnStatus: string;
  /** 操作标识 */
  disOperateFlag: string;
  /** 数据来源 */
  disDataFrom: string;
  /** 状态别名 */
  disStatusAlias: string;
  /** 模板ID */
  disTemplateId: string;
  /** 历史标识 */
  disHistoryFlag: string;
  /** 步骤ID */
  disStepId: string;
  /** 用户 */
  disUser: string;
  /** 差额征税类型代码 */
  cezslxdm: string;
  /** 租户编号 */
  tenantId: string;
  /** 创建部门 */
  createDept: number;
  /** 创建者 */
  createBy: number;
  /** 创建时间 */
  createTime: string;
  /** 更新者 */
  updateBy: number;
  /** 更新时间 */
  updateTime: string;
  /** 备注 */
  remark: string;
  /** 查询参数：蓝字发票代码 */
  fpdm?: string;
  /** 查询参数：蓝字发票号码 */
  fphm?: string;
  /** 查询参数：销售方纳税人识别号 */
  xsfSbh?: string;
  /** 查询参数：购买方纳税人识别号 */
  gmfSbh?: string;
  /** 查询参数：销售方纳税人名称 */
  xsfMc?: string;
  /** 查询参数：购买方名称 */
  gmfMc?: string;
  /** 查询参数：红字确认单编号 */
  qrdbh?: string;
  /** 查询参数：开票日期开始 */
  kprqStart?: string;
  /** 查询参数：开票日期结束 */
  kprqEnd?: string;
  /** 查询参数：录入日期开始 */
  lrrqStart?: string;
  /** 查询参数：录入日期结束 */
  lrrqEnd?: string;
}

// 导出hzqrd类型
export * from './hzqrd-model';
