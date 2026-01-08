/**
 * 报表定制相关类型定义
 */
export namespace ReportDesign {
  /**
   * 报表信息记录
   */
  export interface ReportRecord {
    /** 报表ID */
    reportId: string;
    /** 报表名称 */
    reportName: string;
    /** 子系统ID */
    ssId?: string;
    /** 频度 */
    reportFreqence?: string;
    /** 批次 */
    reportBatch?: number;
    /** 制度报表标识 */
    systemFlag?: string;
    /** 基础单位 */
    baseUnit?: number;
    /** 是否变长表 */
    lengthFlag?: string;
    /** 容差 */
    tolerance?: number;
    /** 是否支持在线分析 */
    analyzeOnline?: string;
    /** 是否自动分页 */
    auotPages?: string;
    /** 保存类型 */
    saveType?: string;
    /** 基础报表 */
    baseReport?: string;
    /** $p1的值 */
    brPara1?: string;
    /** $p2的值 */
    brPara2?: string;
    /** 授权部门主要负责部门 */
    status1?: string;
    /** 扩展备用 status2-status8 */
    status2?: string;
    status3?: string;
    status4?: string;
    status5?: string;
    status6?: string;
    status7?: string;
    status8?: string;
    /** 创建人 */
    createUser?: string;
    /** 修改人 */
    modifyUser?: string;
    /** 最后修改时间 */
    modifyTime?: string;
    /** 当前编辑用户 */
    currModifyUser?: string;
    /** 允许强制提交 */
    canForceSubmit?: string;
    /** 需要总分校验 */
    needTotalVerify?: string;
    /** 启用标识 */
    usingFlag?: string;
    /** 精度 */
    precisionNum?: number;
    /** 需要几个部门审行提交 */
    countDept?: number;
    /** 是否包含衍生报表 */
    isIncludeExtRp?: string;
  }

  /**
   * 报表查询参数
   */
  export interface ReportParams {
    reportId?: string;
    reportName?: string;
    ssId?: string;
    reportFreqence?: string;
    reportBatch?: number;
    usingFlag?: string;
    isIncludeExtRp?: boolean;
    pageNum?: number;
    pageSize?: number;
  }

  /**
   * 口径信息
   */
  export interface Caliber {
    /** 口径ID */
    caliberId: string;
    /** 报表ID */
    reportId: string;
    /** 开始日期 */
    startDate: string;
    /** 结束日期 */
    endDate: string;
    /** 固定行数 */
    fixRows?: number;
    /** 固定列数 */
    fixCols?: number;
    /** 最大行数 */
    maxRows?: number;
    /** 最大列数 */
    maxCols?: number;
    /** 是否有html模板 */
    htmlTemplate?: boolean;
    /** Excel模板 */
    excelTemplate?: any;
  }

  /**
   * 设置口径参数
   */
  export interface CaliberParams {
    caliberId?: string;
    reportId: string;
    startDate: string;
    endDate: string;
    fixRows?: number;
    fixCols?: number;
    maxRows?: number;
    maxCols?: number;
    copyCaliber?: string;
    lastCaliberId?: string;
  }

  /**
   * 行信息
   */
  export interface RowData {
    caliberId?: string;
    rowId: string;
    rowName: string;
    realRowNum: number;
    dataType?: string;
    precisionNum?: number;
    unit?: number;
    readOnly?: string;
    expendFlag?: string;
    viewFormat?: string;
    oldRowId?: string;
  }

  /**
   * 列信息
   */
  export interface ColData {
    caliberId?: string;
    colId: string;
    colName: string;
    realColNum: number;
    dataType?: string;
    precisionNum?: number;
    unit?: number;
    readOnly?: string;
    expendFlag?: string;
    viewFormat?: string;
    oldColId?: string;
  }

  /**
   * 单元格信息
   */
  export interface CellData {
    caliberId: string;
    rowId: string;
    colId: string;
    dataType?: string;
    viewFormat?: string;
    precisionNum?: number;
    unit?: number;
    inReport?: string;
    readOnly?: string;
  }

  /**
   * 公式信息
   */
  export interface Formula {
    caliberId: string;
    rowId: string;
    colId: string;
    calcType: string;
    groupId?: number;
    content: string;
    contentDesc?: string;
    orderNo?: number;
    remark?: string;
    enabled?: string;
    systemFlag?: string;
  }

  /**
   * 公式操作类型
   */
  export interface OperationType {
    /** 操作ID */
    operId: string;
    /** 操作名称 */
    operName: string;
    /** 操作类型 */
    operType: string;
    /** 最大分组 */
    maxGroup: number;
    /** 起始分组 */
    startGroup: number;
  }

  /**
   * 模板上传表单
   */
  export interface TemplateUploadForm {
    reportId: string;
    startDate: string;
    file: File;
    ssId: string;
  }

  /**
   * 制度升级表单
   */
  export interface BeeUploadForm {
    file: File;
    ssId: string;
    initValue: boolean;
    precisionNum: number;
    baseUnit: string;
    coverOrskip: 'cover' | 'skip' | 'update';
    copyFormula: boolean;
    copyReadOnly: boolean;
    copyPrecisionNum: boolean;
  }

  /**
   * 生成制度表单
   */
  export interface MakeBeeForm {
    file: File | null;
    bankName: string;
    makeType: 'history' | 'new';
    ssId: string;
    reportIds: string[];
  }

  /**
   * 历史口径导入表单
   */
  export interface HistoryImportForm {
    file: File;
    ssId: string;
    coverOrskip: 'cover' | 'skip';
  }

  /**
   * 公式导入表单
   */
  export interface FormulaImportForm {
    file: File;
    ssId: string;
    flag: 'add' | 'full';
  }

  /**
   * 函数模型
   */
  export interface ExpressModel {
    name: string;
    type?: string;
    description?: string;
    usage?: string;
    params?: string[];
    example?: string;
  }
}
