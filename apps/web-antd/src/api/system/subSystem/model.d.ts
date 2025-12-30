export interface SysSubSystem {
  subId: number;
  parentId: number;
  ancestors?: string;
  ssId: string;
  ssName: string;
  ssInnerUrl?: string;
  ssOuterUrl?: string;
  orderNum: number;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
  remark?: string;
  children: SysSubSystem[];
}

export interface SysSubSystemOption {
  id: number;
  parentId: number;
  label: string;
  weight: number;
  children: SysSubSystemOption[];
  key: string; // 实际上不存在 ide报错
}

export interface SysSubSystemResp {
  checkedKeys: number[];
  systems: SysSubSystemOption[];
}

/**
 * 子系统表单查询
 */
export interface SysSubSystemQuery {
  ssId?: string;
  ssName?: string;
}
