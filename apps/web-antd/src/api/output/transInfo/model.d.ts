import type { IDS, PageQuery } from '#/api/common';

/**
 * @description: 交易流水信息接口
 */
export interface TransInfo {
  /**
   * 交易流水号
   */
  jylsh: string;

  /**
   * 请求日期
   */
  qqrq: string;

  /**
   * 交易日期
   */
  jyrq: string;

  /**
   * 交易类型
   */
  jylx: string;

  /**
   * 销方识别号
   */
  xsfnsrsbh: string;

  /**
   * 销方名称
   */
  xsfmc: string;

  /**
   * 销方地址电话
   */
  xsfdzdh: string;

  /**
   * 销方银行账号
   */
  xsfyhzh: string;

  /**
   * 购方付款账号
   */
  fkzh: string;

  /**
   * 购方付款名称
   */
  fkmc: string;

  /**
   * 购方识别号
   */
  gmfnsrsbh: string;

  /**
   * 购方名称
   */
  gmfmc: string;

  /**
   * 购方地址电话
   */
  gmfdzdh: string;

  /**
   * 购方银行账号
   */
  gmfyhzh: string;

  /**
   * 购方开户行
   */
  gmfkhh: string;

  /**
   * 购方性质
   */
  gmfxz: string;

  /**
   * 购方手机
   */
  gmfsj: string;

  /**
   * 购方客户类型
   */
  khlx: string;

  /**
   * 购方身份证号码
   */
  gmfsfzhm: string;

  /**
   * 购方邮箱
   */
  gmfemail: string;

  /**
   * 购方取票方式
   */
  collectionMethod: string;

  /**
   * 现转标志
   */
  xzbz: string;

  /**
   * 开票人
   */
  kpr: string;

  /**
   * 收款人
   */
  skr: string;

  /**
   * 复核人
   */
  fhr: string;

  /**
   * 开票类型
   */
  kplx: string;

  /**
   * 扣费日期
   */
  kfrq: string;

  /**
   * 扣费类型
   */
  kflx: string;

  /**
   * 发票种类
   */
  fpzl: string;

  /**
   * 清单标志
   */
  qdbz: string;

  /**
   * 价税合计金额
   */
  jshj: string;

  /**
   * 合计不含税金额
   */
  hjje: string;

  /**
   * 合计税额
   */
  hjse: string;

  /**
   * 含税标志
   */
  hsbz: string;

  /**
   * 已开票金额
   */
  invoiceAmt: string;

  /**
   * 未开票金额
   */
  balanceAmt: string;

  /**
   * 备注
   */
  bz: string;

  /**
   * 项目明细序号
   */
  xmmxxh: string;

  /**
   * 商品编码
   */
  spbm: string;

  /**
   * 自行编码
   */
  zxbm: string;

  /**
   * 项目名称
   */
  xmmc: string;

  /**
   * 计量单位
   */
  dw: string;

  /**
   * 规格型号
   */
  ggxh: string;

  /**
   * 商品税目
   */
  spsm: string;

  /**
   * 项目数量
   */
  xmsl: string;

  /**
   * 项目单价
   */
  xmdj: string;

  /**
   * 项目金额
   */
  xmje: string;

  /**
   * 税率
   */
  sl: string;

  /**
   * 税额
   */
  se: string;

  /**
   * 发票行性质
   */
  fphxz: string;

  /**
   * 优惠政策标识
   */
  yhzcbs: string;

  /**
   * 零税率标识
   */
  lslbs: string;

  /**
   * 增值税特殊管理
   */
  zzstsgl: string;

  /**
   * 扣除额
   */
  kce: string;

  /**
   * 开具种类
   */
  issueType: string;

  /**
   * 红冲状态
   */
  isReverse: string;

  /**
   * 数据来源
   */
  dataSource: string;

  /**
   * 票据编号
   */
  billId: string;

  /**
   * 校验状态
   */
  verifyStatus: string;

  /**
   * 校验结果信息
   */
  verifyMsg: string;

  /**
   * 数据状态
   */
  datastatus: string;

  /**
   * 审核拒绝原因
   */
  checkReason: string;

  /**
   * 是否先开后付数据
   */
  isNeedFlag: string;

  /**
   * 是否标记完成
   */
  isMarkFlag: string;

  /**
   * 标记流水号
   */
  markJylsh: string;

  /**
   * 系统来源ID
   */
  xtly: string;

  /**
   * 单据请求流水号
   */
  ddh: string;

  /**
   * 组织编码
   */
  orgcode: string;

  /**
   * 人员编码
   */
  opercode: string;

  /**
   * 税务登记电话
   */
  swDh: string;

  /**
   * 税务登记地址
   */
  swDz: string;

  /**
   * 基本存款银行
   */
  jbYh: string;

  /**
   * 基本存款账户
   */
  jbZh: string;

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
}

export interface TransInfoQuery extends PageQuery {
  /**
   * 交易流水号
   */
  jylsh?: string;

  /**
   * 请求日期开始
   */
  qqrqBegin?: string;

  /**
   * 请求日期结束
   */
  qqrqEnd?: string;

  /**
   * 交易日期开始
   */
  jyrqBegin?: string;

  /**
   * 交易日期结束
   */
  jyrqEnd?: string;

  /**
   * 销方识别号
   */
  xsfnsrsbh?: string;

  /**
   * 销方名称
   */
  xsfmc?: string;

  /**
   * 购方付款账号
   */
  fkzh?: string;

  /**
   * 购方名称
   */
  gmfmc?: string;

  /**
   * 购方识别号
   */
  gmfnsrsbh?: string;

  /**
   * 购方客户类型
   */
  khlx?: string;

  /**
   * 商品编码
   */
  spbm?: string;

  /**
   * 项目名称
   */
  xmmc?: string;

  /**
   * 含税标志
   */
  hsbz?: string;

  /**
   * 开票类型
   */
  kplx?: string;

  /**
   * 发票种类
   */
  fpzl?: string;

  /**
   * 开具种类
   */
  issueType?: string;

  /**
   * 红冲状态
   */
  isReverse?: string;

  /**
   * 校验状态
   */
  verifyStatus?: string;

  /**
   * 数据状态
   */
  datastatus?: string;

  /**
   * 数据来源
   */
  dataSource?: string;

  /**
   * 票据编号
   */
  billId?: string;

  /**
   * 是否标记完成
   */
  isMarkFlag?: string;

  /**
   * 交易日期开始
   */
  jyrqBegin?: string;

  /**
   * 交易日期结束
   */
  jyrqEnd?: string;
}

export interface TransInfoMarkParams {
  /**
   * 原流水号
   */
  jylsh: string;

  /**
   * 标记流水号
   */
  markJylsh: string;
}

export interface TransInfoApplyMergeParams {
  /**
   * 合并流水号数组
   */
  jylshs: string[];

  /**
   * 合并类型（00合并成一张发票多条明细 01合并成一张发票一条明细）
   */
  mergeType: '00' | '01';
}

export interface TransInfoApplySplitParams {
  /**
   * 交易流水号
   */
  jylsh: string;

  /**
   * 价税合计金额（人民币）
   */
  sumAmtTax: string;

  /**
   * 拆分类型（00拆分成多张发票一条明细 01拆分成一张发票多条明细）
   */
  splitType: '00' | '01';

  /**
   * 第一笔拆分金额
   */
  oneAmt: string;

  /**
   * 第二笔拆分金额
   */
  twoAmt: string;

  /**
   * 第三笔拆分金额
   */
  threeAmt?: string;

  /**
   * 第四笔拆分金额
   */
  fourAmt?: string;

  /**
   * 第五笔拆分金额
   */
  fiveAmt?: string;

  /**
   * 第六笔拆分金额
   */
  sixAmt?: string;

  /**
   * 第七笔拆分金额
   */
  sevenAmt?: string;

  /**
   * 第八笔拆分金额
   */
  eightAmt?: string;
}

export interface TransInfoCheckRefuseParams {
  /**
   * 交易流水号数组
   */
  jylshs: string[];

  /**
   * 审核拒绝原因
   */
  checkReason: string;
}