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
 * 进项随额走势数据
 */
export interface InputBillTrend {
  /** 数据日期 */
  disDataDate: string;
  /** 税额合计 */
  totalSe: number;
  /** 发票数量 */
  billCount: number;
}

/**
 * 供应商分析数据
 */
export interface SupplierAnalysis {
  /** 销售方纳税人识别号 */
  xsfnsrsbh: string;
  /** 销售方纳税人名称 */
  xsfmc: string;
  /** 税额合计 */
  totalSe: number;
  /** 金额合计 */
  totalJe: number;
  /** 价税合计 */
  totalJshj: number;
  /** 发票数量 */
  billCount: number;
  /** 占比 */
  ratio: number;
}

/**
 * 税率分析数据
 */
export interface TaxRateAnalysis {
  /** 税率 */
  slv: number;
  /** 税率显示名称 */
  slvName: string;
  /** 税额合计 */
  totalSe: number;
  /** 金额合计 */
  totalJe: number;
  /** 价税合计 */
  totalJshj: number;
  /** 发票数量 */
  billCount: number;
  /** 占比 */
  ratio: number;
}

/**
 * 地区分析数据
 */
export interface RegionAnalysis {
  /** 地区名称 */
  region: string;
  /** 税额合计 */
  totalSe: number;
  /** 金额合计 */
  totalJe: number;
  /** 价税合计 */
  totalJshj: number;
  /** 发票数量 */
  billCount: number;
  /** 占比 */
  ratio: number;
}

/**
 * 金额分析数据
 */
export interface AmountAnalysis {
  /** 分类名称 */
  categoryName: string;
  /** 税额合计 */
  totalSe: number;
  /** 金额合计 */
  totalJe: number;
  /** 价税合计 */
  totalJshj: number;
  /** 发票数量 */
  billCount: number;
  /** 占比 */
  ratio: number;
}
