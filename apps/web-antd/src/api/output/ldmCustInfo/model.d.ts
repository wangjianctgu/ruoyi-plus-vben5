import type { IDS, PageQuery } from '#/api/common';

/**
 * @description: 银行客户信息接口
 */
export interface LdmCustInfo {
  /**
   * ID主键
   */
  custId?: number;

  /**
   * 机构号
   */
  deptNo?: string;

  /**
   * 客户编号
   */
  custNo?: string;

  /**
   * 购方客户类型（BANK金融机构 INDIVIDUAL个人 CORPORATE非金融机构/公司）
   */
  customerType?: string;

  /**
   * 客户名称
   */
  customerName?: string;

  /**
   * 客户地址
   */
  customerAddress?: string;

  /**
   * 客户电话
   */
  customerPhone?: string;

  /**
   * 纳税人类型（G一般纳税人 S小规模纳税人 I个体纳税人 O其他）
   */
  taxpayerType?: string;

  /**
   * 纳税人识别号
   */
  customerTaxno?: string;

  /**
   * 纳税人开户行
   */
  customerTaxbank?: string;

  /**
   * 纳税人开户行账号
   */
  customerTaxaccount?: string;

  /**
   * 境内境外标识（O境内 F境外）
   */
  ofFlag?: string;

  /**
   * 数据日期
   */
  dataDate?: string;

  /**
   * 备注
   */
  remark?: string;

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

export interface LdmCustInfoQuery extends PageQuery {
  /**
   * 机构号
   */
  deptNo?: string;

  /**
   * 客户编号
   */
  custNo?: string;

  /**
   * 购方客户类型
   */
  customerType?: string;

  /**
   * 客户名称
   */
  customerName?: string;

  /**
   * 纳税人类型
   */
  taxpayerType?: string;

  /**
   * 纳税人识别号
   */
  customerTaxno?: string;

  /**
   * 纳税人开户行
   */
  customerTaxbank?: string;

  /**
   * 境内境外标识
   */
  ofFlag?: string;

  /**
   * 开始数据日期
   */
  beginDataDate?: string;

  /**
   * 结束数据日期
   */
  endDataDate?: string;
}