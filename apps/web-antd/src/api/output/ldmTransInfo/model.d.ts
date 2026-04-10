import type { IDS, PageQuery } from '#/api/common';

/**
 * @description: 银行交易流水信息接口
 */
export interface LdmTransInfo {
  /**
   * ID主键
   */
  transId?: number;

  /**
   * 交易流水号
   */
  jylsh?: string;

  /**
   * 机构号
   */
  deptNo?: string;

  /**
   * 交易日期
   */
  transDate?: string;

  /**
   * 记账日期
   */
  incomeDate?: string;

  /**
   * 交易编码（会计科目）
   */
  transCode?: string;

  /**
   * 客户编号
   */
  customerId?: string;

  /**
   * 客户账号
   */
  customerAcc?: string;

  /**
   * 币种（CNY人民币 USD美元 HKD港元）
   */
  transCurr?: string;

  /**
   * 原币收入金额
   */
  sumAmtTaxCcy?: number;

  /**
   * 人民币收入金额
   */
  sumAmtTax?: number;

  /**
   * 折算汇率
   */
  exchangeRate?: number;

  /**
   * 收款标识（N计税 Y收款）
   */
  incomeFlag?: string;

  /**
   * 冲正标识（N非冲正 Y冲正）
   */
  flushFlag?: string;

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

export interface LdmTransInfoQuery extends PageQuery {
  /**
   * 交易流水号
   */
  jylsh?: string;

  /**
   * 机构号
   */
  deptNo?: string;

  /**
   * 开始交易日期
   */
  beginTransDate?: string;

  /**
   * 结束交易日期
   */
  endTransDate?: string;

  /**
   * 开始记账日期
   */
  beginIncomeDate?: string;

  /**
   * 结束记账日期
   */
  endIncomeDate?: string;

  /**
   * 交易编码
   */
  transCode?: string;

  /**
   * 客户编号
   */
  customerId?: string;

  /**
   * 客户账号
   */
  customerAcc?: string;

  /**
   * 币种
   */
  transCurr?: string;

  /**
   * 收款标识
   */
  incomeFlag?: string;

  /**
   * 冲正标识
   */
  flushFlag?: string;

  /**
   * 开始数据日期
   */
  beginDataDate?: string;

  /**
   * 结束数据日期
   */
  endDataDate?: string;
}