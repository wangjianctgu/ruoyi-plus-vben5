export interface ConfigRecord {
  configId?: string | number;
  configName: string;
  configKey: string;
  configValue: string;
  configType: string;
  ssId: string;
  remark?: string;
  createTime?: string;
}

export interface ConfigQuery {
  pageNum?: number;
  pageSize?: number;
  configName?: string;
  configKey?: string;
  configType?: string;
  ssId?: string;
}
