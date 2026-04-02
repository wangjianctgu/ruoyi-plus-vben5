export interface InputBillInfo {
  /** ID */
  id: string;
  /** 来源 0：归集 1：查验 */
  billsource: string;
  /** 发票代码 */
  fpdm: string;
  /** 发票号码 */
  fphm: string;
  /** 纸质发票号码 */
  zzfphm: string;
  /** 开票日期 */
  kprq: string;
  /** 销售方纳税人识别号 */
  xsfnsrsbh: string;
  /** 销售方纳税人名称 */
  xsfmc: string;
  /** 购买方纳税人识别号 */
  gmfnsrsbh: string;
  /** 购买方纳税人名称 */
  gmfmc: string;
  /** 发票状态标识 */
  fpztbz: string;
  /** 金额 */
  je: number;
  /** 税额 */
  se: number;
  /** 税率 */
  slv: number;
  /** 价税合计 */
  jshj: number;
  /** 发票类型 */
  fplx: string;
  /** 发票状态 */
  fpzt: string;
  /** 入账时间 */
  rzsj: string;
  /** 入账状态 */
  rzzt: string;
  /** 入账结果 */
  rzjg: string;
  /** 入账失败原因 */
  rzfailuremsg: string;
  /** 入账用途 */
  rzyt: string;
  /** 勾选时间 */
  gxsj: string;
  /** 勾选结果 */
  gxjg: string;
  /** 勾选状态 */
  gxzt: string;
  /** 勾选失败原因 */
  gxfailuremsg: string;
  /** 异常凭证状态 */
  ycpzzt: string;
  /** 红字锁定标识 */
  hzsdbs: string;
  /** 变更日期 */
  bgrq: string;
  /** 发票票种代码 */
  fppzdm: string;
  /** 发票用途 */
  fpyt: string;
  /** 校验码 */
  jym: string;
  /** 增值税优惠用途 */
  zzsyhyt: string;
  /** 成品油异常标识 */
  cpyycbs: string;
  /** 税款所属期 */
  skssq: string;
  /** 锁定状态 */
  sdzt: string;
  /** 查验结果 */
  cyjg: string;
  /** 开票人 */
  kpr: string;
  /** 已入账税款所属期 */
  yrzskssq: string;
  /** 不抵扣类型 */
  bdklx: string;
  /** 不抵扣原因 */
  bdkyy: string;
  /** 处理人 */
  operateuser: string;
  /** 处理时间 */
  operatetime: string;
  /** 特定要素类型代码 */
  tdyslxdm: string;
  /** 开具红字发票对应的纸质发票代码 */
  kjhzfpdydzzfpdm: string;
  /** 开具红字发票对应的纸质发票号码 */
  kjhzfpdydzzfphm: string;
  /** 开具红字发票对应的蓝字发票号码 */
  kjhzfpdydlzfphm: string;
  /** 结算方式 */
  jsfsdm: string;
  /** 是否蓝字发票 */
  sflzfp: string;
  /** 扣除额 */
  kce: number;
  /** 增值税即征即退代码 */
  zzsjzjtdm: string;
  /** 出口退税类代码 */
  cktsldm: string;
  /** 复核人姓名 */
  fhrxm: string;
  /** 收款人姓名 */
  skrxm: string;
  /** 销售方地址电话 */
  xsfdzdh: string;
  /** 销售方银行账号 */
  xsfyhzh: string;
  /** 购买方地址电话 */
  gmfdzdh: string;
  /** 购买方银行账号 */
  gmfyhzh: string;
  /** 特殊票种 */
  tspz: string;
  /** 代开发票真实销售方识别号 */
  dkxsfsbh: string;
  /** 代开发票真实销售方名称 */
  dkxsfmc: string;
  /** 作废日期 */
  zfrq: string;
  /** 开具类型（代开标识） */
  kjlx: string;
  /** 含税税率标识 */
  hsslbz: string;
  /** 是否红冲申请 Y:是 */
  sfhcsq: string;
  /** 适用税率标识 */
  syslbs: string;
  /** 不征税金额 */
  bzsje: number;
  /** 销方纳税人类型代码 */
  reserved1: string;
  /** 备用字段2 */
  reserved2: string;
  /** 泰山查验接口-累计使用税额 */
  reserved3: string;
  /** 备用字段4 */
  reserved4: string;
  /** 泰山推送待抵扣状态 */
  reserved5: string;
  /** 备用字段6 */
  reserved6: string;
  /** 备用字段7 */
  reserved7: string;
  /** 备用字段8 */
  reserved8: string;
  /** 泰山查验-使用状态 */
  reserved9: string;
  /** 备用字段10 */
  reserved10: string;
  /** 关联键 */
  sublistKey: string;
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
  /** 影像文件地址 */
  yxpath: string;
  /** 影像文件上传人 */
  yxuploaduser: string;
  /** 影像文件上传时间 */
  yxuploadtime: string;
  /** 农产品处理结果 */
  ncpcljg: string;
  /** 农产品类型 */
  ncplx: string;
  /** 农产品勾选类型 */
  ncpgxlx: string;
  /** 农产品确认状态 */
  ncpqrzt: string;
  /** 农产品确认时间 */
  ncpqrsj: string;
  /** 批次号 */
  batchId: string;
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
  /** 开票日期开始 */
  kprqStart?: string;
  /** 开票日期结束 */
  kprqEnd?: string;
}