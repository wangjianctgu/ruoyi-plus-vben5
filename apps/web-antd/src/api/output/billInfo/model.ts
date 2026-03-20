/**
 * 数电发票信息模型
 */
export interface BillInfo {
  billId?: string;
  applyDate?: string;
  billDate?: string;
  billNo?: string;
  gmfmc?: string;
  gmfnsrsbh?: string;
  khlx?: string;
  gmfdzdh?: string;
  gmfkhh?: string;
  gmfyhzh?: string;
  gmfxz?: string;
  gmfsj?: string;
  gmfemail?: string;
  gmfsfzhm?: string;
  collectionMethod?: string;
  xsfmc?: string;
  xsfnsrsbh?: string;
  xsfdzdh?: string;
  xsfyhzh?: string;
  jshj?: string;
  hjje?: string;
  hjse?: string;
  kpr?: string;
  fhr?: string;
  skr?: string;
  fpzl?: string;
  issueType?: string;
  isReverse?: string;
  bz?: string;
  dataSource?: string;
  verifyStatus?: string;
  verifyMsg?: string;
  datastatus?: string;
  checkReason?: string;
  kprq?: string;
  pdfstatus?: string;
  pdfmessg?: string;
  pdfUrl?: string;
  ofdUrl?: string;
  xmlUrl?: string;
  oriBillId?: string;
  oriBillCode?: string;
  oriBillNo?: string;
  operatestatus?: string;
  xxbbh?: string;
  uuid?: string;
  xxbzt?: string;
  xxbztDm?: string;
  outputBillItemInfoList?: BillItemInfo[];
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 发票明细信息模型
 */
export interface BillItemInfo {
  billItemId?: string;
  billId?: string;
  mxxh?: string;
  spbm?: string;
  zxbm?: string;
  xmmc?: string;
  ggxh?: string;
  dw?: string;
  spsm?: string;
  xmsl?: string;
  xmdj?: string;
  xmje?: string;
  se?: string;
  sl?: string;
  hsbz?: string;
  fphxz?: string;
  yhzcbs?: string;
  lslbs?: string;
  zzstsgl?: string;
  kce?: string;
  spfwjc?: string;
  bz?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询参数
 */
export interface BillInfoQuery {
  pageNum?: number;
  pageSize?: number;
  billId?: string;
  applyDate?: string;
  billDate?: string;
  billCode?: string;
  billNo?: string;
  gmfmc?: string;
  gmfnsrsbh?: string;
  xsfmc?: string;
  xsfnsrsbh?: string;
  fpzl?: string;
  issueType?: string;
  isReverse?: string;
  dataSource?: string;
  verifyStatus?: string;
  verifyMsg?: string;
  datastatus?: string;
  checkReason?: string;
  kprq?: string;
  pdfstatus?: string;
  pdfmessg?: string;
  pdfUrl?: string;
  ofdUrl?: string;
  xmlUrl?: string;
  oriBillId?: string;
  oriBillCode?: string;
  oriBillNo?: string;
  operatestatus?: string;
  xxbbh?: string;
  uuid?: string;
  xxbzt?: string;
  xxbztDm?: string;
  params?: {
    beginApplyDate?: string;
    endApplyDate?: string;
    beginBillDate?: string;
    endBillDate?: string;
  };
}

/**
 * 发票样票信息模型
 */
export interface BillSample {
  billId?: string;
  erweimaCode?: string;
  virtualDevSerialnum?: string;
  provinceInvoiceTypeCode?: string;
  invoiceCode?: string;
  invoiceNo?: string;
  invoiceIssueDate?: string;
  invoiceCheckCode?: string;
  buyerName?: string;
  buyerTaxId?: string;
  buyerAddrTel?: string;
  buyerFinancialAccount?: string;
  codePassWord?: string;
  amount?: string;
  taxAmount?: string;
  jiashuihejizhongwen?: string;
  jiashuiheji?: string;
  sellerName?: string;
  sellerTaxId?: string;
  sellerAddrTel?: string;
  sellerFinancialAccount?: string;
  note?: string;
  payee?: string;
  checker?: string;
  invoiceClerk?: string;
  sellgaizhang?: string;
  vmsBillItemSampleVoList?: BillSampleItem[];
}

/**
 * 发票样票明细模型
 */
export interface BillSampleItem {
  itemName?: string;
  specification?: string;
  measurementDimension?: string;
  quantity?: string;
  price?: string;
  amount?: string;
  taxScheme?: string;
  taxAmount?: string;
}