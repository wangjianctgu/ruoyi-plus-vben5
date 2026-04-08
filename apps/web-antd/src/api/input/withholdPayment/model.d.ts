import type { PageQuery } from '#/api/common';

export interface InputWithholdingPayment {
  id: string;
  withholdingVoucherNo?: string;
  obligorTaxNo?: string;
  obligorName?: string;
  taxpayerTaxNo?: string;
  taxpayerName?: string;
  taxableAmount?: number | string;
  paidAmount?: number | string;
  issueDate?: string;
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

export interface InputWithholdingPaymentQuery
  extends PageQuery,
    Partial<InputWithholdingPayment> {
  issueDateEnd?: string;
  issueDateStart?: string;
  accountPageOnly?: boolean;
}

export interface InputWithholdingPaymentCheckBo {
  ids: string[];
  gxlxDm: string;
  bdklx?: string;
  bdkyy?: string;
}

export interface InputWithholdingPaymentAccountBo {
  ids: string[];
  /** 入账用途（02/03 入账，06 撤销入账） */
  rzyt?: string;
  /** 入账时间，页面按 YYYYMM 传入 */
  rzsj?: string;
}
