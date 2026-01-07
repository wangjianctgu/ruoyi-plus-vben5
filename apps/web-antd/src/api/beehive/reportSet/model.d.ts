export namespace ReportSet {
  export interface ReportSetRecord {
    /**
     * 主键ID
     */
    brsId?: number;

    /**
     * 法人机构编号
     */
    legalInstNo: string;

    /**
     * 法人机构名称
     */
    legalInstName?: string;

    /**
     * 报文集编号
     */
    reportSetNo: string;

    /**
     * 报文集名称
     */
    reportSetName: string;

    /**
     * 统计口径名称
     */
    fitechRangeName: string;

    /**
     * 频度
     */
    reportFreqence: string;

    /**
     * 备注
     */
    remark?: string;

    /**
     * 创建者
     */
    createBy?: string;

    /**
     * 创建时间
     */
    createTime?: string;

    /**
     * 更新者
     */
    updateBy?: string;

    /**
     * 更新时间
     */
    updateTime?: string;
  }

  export interface ReportSetParams {
    legalInstNo?: string;
    reportSetNo?: string;
    reportSetName?: string;
    fitechRangeName?: string;
    reportFreqence?: string;
    pageNum?: number;
    pageSize?: number;
  }
}
