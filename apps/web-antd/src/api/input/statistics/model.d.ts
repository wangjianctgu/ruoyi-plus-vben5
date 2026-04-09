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