export type { InputBillInfo } from '#/api/input/redInvoice/billinfo/model';

export interface InputBillAccountBo {
  /** 发票ID集合 */
  ids: string[];
  /** 入账用途（02/03 入账，06 撤销入账） */
  rzyt?: string;
  /** 入账时间 */
  rzsj?: string;
}
