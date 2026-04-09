/**
 * 发票类型税额比统计数据
 */
export interface InvoiceTypeTaxRatio {
  /** 发票类型 */
  fplx: string;
  /** 发票类型名称 */
  fplxName: string;
  /** 税额合计 */
  totalSe: number;
  /** 占比 */
  ratio: number;
}

/**
 * 进项税额走势数据
 */
export interface InputBillTrend {
  /** 数据日期 */
  disDataDate: string;
  /** 税额合计 */
  totalSe: number;
  /** 发票数量 */
  billCount: number;
}
