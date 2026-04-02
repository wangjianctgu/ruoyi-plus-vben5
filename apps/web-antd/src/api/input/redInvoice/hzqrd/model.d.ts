export interface InputRedInvoiceHzqrd {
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
  /** 数据来源 */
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
  /** 数据来源 */
  disDataFrom: string;
  /** 租户编号 */
  tenantId: string;
  /** 备注 */
  remark: string;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime: string;
}