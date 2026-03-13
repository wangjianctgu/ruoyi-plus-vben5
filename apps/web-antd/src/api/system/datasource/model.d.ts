export interface Datasource {
  logicId?: string;
  ssId: string;
  dsType: string;
  nameOrUrl: string;
  driverName?: string;
  jdbcUsername?: string;
  jdbcPassword?: string;
  enable?: string;
  dsName: string;
  validTable?: string;
  initialSize?: string;
  maxActive?: string;
  maxWait?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

export interface TableTreeNode {
  id: string;
  text: string;
  children?: TableTreeNode[];
}

export interface QueryResult {
  error?: string;
  nonQueryTable?: number;
  listTable?: any[];
  fieldheader?: Array<{ dataIndex: string; text: string }>;
  formatSql?: string;
}