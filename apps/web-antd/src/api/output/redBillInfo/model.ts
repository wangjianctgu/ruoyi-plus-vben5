/**
 * 红票信息模型
 */
export interface RedBillInfo {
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
  vmsBillItemInfoList?: BillItemInfo[];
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
  spbm?: string;
  zxbm?: string;
  xmmc?: string;
  ggxh?: string;
  dw?: string;
  xmsl?: string;
  xmdj?: string;
  xmje?: string;
  se?: string;
  sl?: string;
  hsbz?: string;
  spsm?: string;
  fphxz?: string;
  yhzcbs?: string;
  lslbs?: string;
  zzstsgl?: string;
  kce?: string;
  spfwjc?: string;
  bz?: string;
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
 * 审核拒绝参数
 */
export interface CheckRefuseParams {
  billIds: string;
  checkReason: string;
}

/**
 * 红字确认单查询参数
 */
export interface VerifySheetParams {
  billId?: string;
  billNo?: string;
  [key: string]: any;
}

/**
 * 红字确认单确认参数
 */
export interface RedFlushVerifyParams {
  billId?: string;
  verifySheetId?: string;
  [key: string]: any;
}

/**
 * 红冲撤回参数
 */
export interface RedInvoiceRefuseParams {
  billIds: string;
  checkReason?: string;
}

/**
 * 下载参数
 */
export interface DownloadParams {
  downflag: string;
  nsrsbh: string;
  fphm: string;
  kprq: string;
  addSeal?: string;
}
