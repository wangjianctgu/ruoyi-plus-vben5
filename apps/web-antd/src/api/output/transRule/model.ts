import type { ID } from "#/api/common";

/**
 * 交易规则信息
 */
export interface TransRule {
  transRuleId: ID;
  transCode?: string;
  transName?: string;
  transType?: string;
  ledgerAccount?: string;
  loanFlag?: string;
  customerType?: string;
  ofFlag?: string;
  taxpayerType?: string;
  taxpayerRule?: string;
  incomeType?: string;
  taxFlag?: string;
  taxRateCode?: string;
  taxRate?: number;
  isTaxationFlag?: string;
  taxationType?: string;
  isAmtTaxFlag?: string;
  isLedgerFlag?: string;
  isSaleFlag?: string;
  isShareFlag?: string;
  shareContent?: string;
  shareTaxCode?: string;
  isUseFlag?: string;
  fapiaoType?: string;
  ioFlag?: string;
  inputCodeNo?: string;
  verifyStatus?: string;
  verifyMsg?: string;
  datastatus?: string;
  checkReason?: string;
  dataSource?: string;
  remark?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 交易规则查询参数
 */
export interface TransRuleQuery {
  transCode?: string;
  transName?: string;
  transType?: string;
  ledgerAccount?: string;
  customerType?: string;
  ofFlag?: string;
  taxpayerType?: string;
  taxpayerRule?: string;
  taxFlag?: string;
  taxRateCode?: string;
  isSaleFlag?: string;
  verifyStatus?: string;
  datastatus?: string;
  pageNum?: number;
  pageSize?: number;
}

/**
 * 交易规则审核参数
 */
export interface TransRuleCheckParams {
  transRuleIds: ID[];
  checkReason?: string;
}
