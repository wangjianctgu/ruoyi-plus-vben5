/**
 * 数电发票明细信息模型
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
export interface BillItemInfoQuery {
  pageNum?: number;
  pageSize?: number;
  billItemId?: string;
  billId?: string;
  spbm?: string;
  xmmc?: string;
  ggxh?: string;
  hsbz?: string;
}