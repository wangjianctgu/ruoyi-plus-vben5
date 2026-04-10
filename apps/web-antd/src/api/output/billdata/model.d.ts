import type { PageQuery } from '#/api/common';

/**
 * @description: 单据信息管理接口
 */
export interface OutputBillData {
  /**
   * 单据请求唯一流水号
   */
  ddh?: string;

  /**
   * 系统来源ID
   */
  xtly?: string;

  /**
   * 交易流水号
   */
  jylsh?: string;

  /**
   * 交易日期
   */
  jyrq?: string;

  /**
   * 交易类型
   */
  jylx?: string;

  /**
   * 销方识别号
   */
  xsfnsrsbh?: string;

  /**
   * 销方名称
   */
  xsfmc?: string;

  /**
   * 销方地址电话
   */
  xsfdzdh?: string;

  /**
   * 销方银行账号
   */
  xsfyhzh?: string;

  /**
   * 购方名称
   */
  gmfmc?: string;

  /**
   * 购方识别号
   */
  gmfnsrsbh?: string;

  /**
   * 购方地址电话
   */
  gmfdzdh?: string;

  /**
   * 购方银行账号
   */
  gmfyhzh?: string;

  /**
   * 购方开户行
   */
  gmfkhh?: string;

  /**
   * 购方性质（0个人 1小规模纳税人 2非一般纳税人 3非企业机构单位）
   */
  gmfxz?: string;

  /**
   * 购方手机
   */
  gmfsj?: string;

  /**
   * 现转标志（1现金 2转账）
   */
  xzbz?: string;

  /**
   * 购方客户类型（1对公 2对私）
   */
  khlx?: string;

  /**
   * 购方付款账号
   */
  fkzh?: string;

  /**
   * 购方付款名称
   */
  fkmc?: string;

  /**
   * 购方身份证号码
   */
  gmfsfzhm?: string;

  /**
   * 购方邮箱
   */
  gmfemail?: string;

  /**
   * 开票人
   */
  kpr?: string;

  /**
   * 收款人
   */
  skr?: string;

  /**
   * 复核人
   */
  fhr?: string;

  /**
   * 请求日期
   */
  qqrq?: string;

  /**
   * 扣费日期
   */
  kfrq?: string;

  /**
   * 扣费类型
   */
  kflx?: string;

  /**
   * 开票类型（1新增 2禁用 3系统外已开票）
   */
  kplx?: string;

  /**
   * 发票种类（01数电专票 02数电普票 51电子发票 2纸质普票 0纸质专票）
   */
  fpzl?: string;

  /**
   * 清单标志（0不含清单 1含清单）
   */
  qdbz?: string;

  /**
   * 价税合计金额
   */
  jshj?: string;

  /**
   * 合计不含税金额
   */
  hjje?: string;

  /**
   * 合计税额
   */
  hjse?: string;

  /**
   * 含税标志（0不含税 1含税）
   */
  hsbz?: string;

  /**
   * 备注
   */
  bz?: string;

  /**
   * 组织编码
   */
  orgcode?: string;

  /**
   * 人员编码
   */
  opercode?: string;

  /**
   * 项目明细序号
   */
  xmmxxh?: string;

  /**
   * 发票行性质（0正常行 1折扣行 2被折扣行）
   */
  fphxz?: string;

  /**
   * 项目名称
   */
  xmmc?: string;

  /**
   * 计量单位
   */
  dw?: string;

  /**
   * 规格型号
   */
  ggxh?: string;

  /**
   * 项目数量
   */
  xmsl?: string;

  /**
   * 项目单价
   */
  xmdj?: string;

  /**
   * 项目金额
   */
  xmje?: string;

  /**
   * 税率
   */
  sl?: string;

  /**
   * 税额
   */
  se?: string;

  /**
   * 商品编码
   */
  spbm?: string;

  /**
   * 优惠政策标识
   */
  yhzcbs?: string;

  /**
   * 零税率标识（空非零税率 1免税 2不征税 3普通零税率）
   */
  lslbs?: string;

  /**
   * 增值税特殊管理
   */
  zzstsgl?: string;

  /**
   * 扣除额
   */
  kce?: string;

  /**
   * 税务登记电话
   */
  swDh?: string;

  /**
   * 税务登记地址
   */
  swDz?: string;

  /**
   * 基本存款银行
   */
  jbYh?: string;

  /**
   * 基本存款账户
   */
  jbZh?: string;

  /**
   * 创建者
   */
  createBy?: number;

  /**
   * 创建时间
   */
  createTime?: string;

  /**
   * 更新者
   */
  updateBy?: number;

  /**
   * 更新时间
   */
  updateTime?: string;
}

export interface OutputBillDataQuery extends PageQuery {
  /**
   * 系统来源ID
   */
  xtly?: string;

  /**
   * 单据请求唯一流水号
   */
  ddh?: string;

  /**
   * 交易流水号
   */
  jylsh?: string;

  /**
   * 交易日期
   */
  jyrq?: string;

  /**
   * 销方识别号
   */
  xsfnsrsbh?: string;

  /**
   * 销方名称
   */
  xsfmc?: string;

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
   * 开票类型
   */
  kplx?: string;

  /**
   * 发票种类
   */
  fpzl?: string;

  /**
   * 含税标志
   */
  hsbz?: string;

  /**
   * 商品编码
   */
  spbm?: string;

  /**
   * 项目名称
   */
  xmmc?: string;

  /**
   * 请求日期
   */
  qqrq?: string;
}