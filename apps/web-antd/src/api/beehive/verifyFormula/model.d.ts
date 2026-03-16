import type { PageQuery } from '#/api/common';

export namespace VerifyFormula {
  export interface FormulaRecord {
    reportName?: string;
    reportId?: string;
    caliberId?: string;
    colId?: string;
    colName?: string;
    rowId?: string;
    rowName?: string;
    calcType?: string;
    infoValue?: string;
    content?: string;
    contentDesc?: string;
    groupId?: string;
    systemFlag?: string;
    enabled?: string;
    needMemo?: string;
  }

  export interface QueryParams extends PageQuery {
    ssId?: string;
    reportId?: string;
    caliberDate?: string;
  }
}
