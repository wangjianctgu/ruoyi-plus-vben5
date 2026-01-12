export interface SummaryRela {
  summaryTypeId: string;
  superiorInstId: string;
  subordinateInstId: string;
  superiorInstName?: string;
  subordinateInstName?: string;
  calcFlag: 'N' | 'Y';
  operatorFlag: '+' | '-';
  createTime?: string;
  updateTime?: string;
  [key: string]: any;
}

export interface SummaryRelaQuery {
  pageNum?: number;
  pageSize?: number;
  summaryTypeId?: string;
  superiorInstId?: string;
  subordinateInstId?: string;
}

export interface DeptTreeNode {
  deptId: number | string;
  deptNo: string;
  deptName: string;
  parentId?: number | string;
  children?: DeptTreeNode[];
  [key: string]: any;
}
