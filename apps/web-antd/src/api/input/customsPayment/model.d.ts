import type { PageQuery } from '#/api/common';

export interface InputCustomsPayment {
  id: string;
  customsPaymentNo?: string;
  issueDate?: string;
  taxAmount?: number | string;
  payerTaxNo?: string;
  payerName?: string;
  duplicateLockFlag?: string;
  checkTime?: string;
  checkStatus?: string;
  checkResult?: string;
  checkFailureMsg?: string;
  noDeductionType?: string;
  noDeductionReason?: string;
  taxPeriod?: string;
  accountTime?: string;
  accountStatus?: string;
  accountFailureMsg?: string;
  accountResult?: string;
  accountPurpose?: string;
  postedTaxPeriod?: string;
  operateUser?: string;
  operateTime?: string;
  jsonData?: string;
  batchId?: string;
  remark?: string;
}

export interface InputCustomsPaymentItem {
  id: string;
  customsPaymentNo?: string;
  taxNo?: string;
  dutyPaidValue?: number | string;
  taxAmount?: number | string;
  goodsName?: string;
}

export interface InputCustomsPaymentQuery
  extends PageQuery,
    Partial<InputCustomsPayment> {
  issueDateEnd?: string;
  issueDateStart?: string;
  accountPageOnly?: boolean;
}

export interface InputCustomsPaymentCheckBo {
  ids: string[];
  gxlxDm: string;
  bdklx?: string;
  bdkyy?: string;
}

export interface InputCustomsPaymentAccountBo {
  ids: string[];
  /** 入账用途（02 可抵扣入账，03 不可抵扣入账，06 撤销入账） */
  rzyt?: string;
  /** 入账时间，页面按 YYYYMM 传入 */
  rzsj?: string;
}
