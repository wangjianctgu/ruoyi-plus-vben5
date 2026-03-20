/**
 * 旧系统发票管理模型
 */
export interface BillInfoOld {
  cguid?: string;
  fpqqlsh?: string;
  ddh?: string;
  fkzh?: string;
  dsptbm?: string;
  qqrq?: string;
  flbmbbh?: string;
  fpdm?: string;
  fphm?: string;
  kprq?: string;
  jshj?: string;
  hjje?: string;
  hjse?: string;
  sl?: string;
  hcbz?: string;
  yfpDm?: string;
  yfpHm?: string;
  swjgDm?: string;
  czdm?: string;
  kpr?: string;
  fhr?: string;
  skr?: string;
  bz?: string;
  ghfMc?: string;
  ghfNsrsbh?: string;
  ghfGddh?: string;
  ghfDh?: string;
  ghfYhzh?: string;
  ghfSj?: string;
  ghfEmail?: string;
  xhfMc?: string;
  xhfNsrsbh?: string;
  xhfDz?: string;
  xhfDh?: string;
  xhfYhzh?: string;
  kpbz?: string;
  invCode?: string;
  invMsg?: string;
  invTime?: string;
  signCode?: string;
  signMsg?: string;
  signTime?: string;
  emailCount?: string;
  cancelFlag?: string;
  printFlag?: string;
  redFlag?: string;
  infoMonth?: string;
  listName?: string;
  pdfFile?: string;
  fpbj?: string;
  bjbz?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询参数
 */
export interface BillInfoOldQuery {
  pageNum?: number;
  pageSize?: number;
  fpqqlsh?: string;
  fkzh?: string;
  dsptbm?: string;
  qqrq?: string;
  fpdm?: string;
  fphm?: string;
  kprq?: string;
  hcbz?: string;
  yfpDm?: string;
  yfpHm?: string;
  swjgDm?: string;
  czdm?: string;
  ghfMc?: string;
  ghfNsrsbh?: string;
  xhfMc?: string;
  xhfNsrsbh?: string;
  kpbz?: string;
  cancelFlag?: string;
  printFlag?: string;
  redFlag?: string;
  fpbj?: string;
  params?: {
    beginQqrq?: string;
    endQqrq?: string;
    beginKprq?: string;
    endKprq?: string;
  };
}