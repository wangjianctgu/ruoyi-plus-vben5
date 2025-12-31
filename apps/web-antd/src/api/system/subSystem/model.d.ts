export interface SubSystem {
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
  children: SubSystem[];
}

export interface SubSystemOption {
  id: number;
  parentId: number;
  label: string;
  weight: number;
  children: SubSystemOption[];
  key: string; // 实际上不存在 ide报错
}

export interface SubSystemResp {
  checkedKeys: number[];
  systems: SubSystemOption[];
}

/**
 * 子系统表单查询
 */
export interface SubSystemQuery {
  ssId?: string;
  ssName?: string;
}
