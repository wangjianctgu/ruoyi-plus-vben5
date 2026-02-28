import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { listReportAll } from '#/api/beehive/reportDesign';
import { deptIncludeList, lpInstList } from '#/api/system/dept';

/**
 * 加载法人机构选项
 */
async function loadLpInstOptions() {
  const data = await lpInstList();
  const list = Array.isArray(data) ? data : (data as any)?.data || [];
  return list.map((item: any) => ({
    label: `${item.deptName}(${item.deptNo})`,
    value: item.deptNo,
    deptId: item.deptId,
    deptName: item.deptName,
    deptNo: item.deptNo,
  }));
}

/**
 * 加载法人机构下级机构选项（使用 deptIncludeList 获取扁平列表）
 * @param legalInstDeptId 法人机构的 deptId
 */
async function loadInstOptionsByDeptId(legalInstDeptId: number | string) {
  const data = await deptIncludeList(legalInstDeptId);
  const list = Array.isArray(data) ? data : [];
  return list.map((item: any) => ({
    label: `${item.deptName}(${item.deptNo})`,
    value: item.deptNo,
    deptNo: item.deptNo,
    deptName: item.deptName,
    deptId: item.deptId,
  }));
}

/**
 * 加载报表选项
 */
async function loadReportOptions() {
  const data = await listReportAll({});
  const list = Array.isArray(data) ? data : [];
  return list.map((item: any) => ({
    label: `${item.reportName}(${item.reportId})`,
    value: item.reportId,
    reportId: item.reportId,
    reportName: item.reportName,
  }));
}

// 缓存法人机构选项
let lpInstOptionsCache: any[] | null = null;
export async function getLpInstOptions() {
  if (!lpInstOptionsCache) {
    lpInstOptionsCache = await loadLpInstOptions();
  }
  return lpInstOptionsCache;
}

// 缓存报表选项
let reportOptionsCache: any[] | null = null;
export async function getReportOptions() {
  if (!reportOptionsCache) {
    reportOptionsCache = await loadReportOptions();
  }
  return reportOptionsCache;
}

// 导出 loadInstOptionsByDeptId 给外部使用
export { loadInstOptionsByDeptId };

/**
 * 查询表单配置
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'ApiSelect',
    fieldName: 'legalInstNo',
    label: '法人机构',
    componentProps: {
      api: getLpInstOptions,
      placeholder: '请选择法人机构',
      showSearch: true,
      allowClear: true,
      getPopupContainer,
      filterOption: (input: string, option: any) =>
        option.label.toLowerCase().includes(input.toLowerCase()),
    },
  },
  {
    component: 'Input',
    fieldName: 'instNo',
    label: '机构编号',
    componentProps: {
      placeholder: '请输入机构编号',
    },
  },
  {
    component: 'Input',
    fieldName: 'instName',
    label: '机构名称',
    componentProps: {
      placeholder: '请输入机构名称',
    },
  },
  {
    component: 'ApiSelect',
    fieldName: 'reportNo',
    label: '报表',
    componentProps: {
      api: getReportOptions,
      placeholder: '请选择报表',
      showSearch: true,
      allowClear: true,
      getPopupContainer,
      filterOption: (input: string, option: any) =>
        option.label.toLowerCase().includes(input.toLowerCase()),
    },
  },
  {
    component: 'Input',
    fieldName: 'reportName',
    label: '报表名称',
    componentProps: {
      placeholder: '请输入报表名称',
    },
  },
  {
    component: 'Input',
    fieldName: 'fitechFiller',
    label: '填表人',
    componentProps: {
      placeholder: '请输入填表人',
    },
  },
  {
    component: 'Input',
    fieldName: 'fitechChecker',
    label: '复核人',
    componentProps: {
      placeholder: '请输入复核人',
    },
  },
  {
    component: 'Input',
    fieldName: 'fitechPrincipal',
    label: '负责人',
    componentProps: {
      placeholder: '请输入负责人',
    },
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    field: 'legalInstNo',
    title: '法人机构名称[编号]',
    minWidth: 180,
    showOverflow: true,
    slots: {
      default: ({ row }) => {
        return `${row.legalInstName || ''}[${row.legalInstNo || ''}]`;
      },
    },
  },
  {
    field: 'instNo',
    title: '机构名称[编号]',
    minWidth: 150,
    showOverflow: true,
    slots: {
      default: ({ row }) => {
        return `${row.instName || ''}[${row.instNo || ''}]`;
      },
    },
  },
  {
    field: 'reportNo',
    title: '报表编号',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'reportName',
    title: '报表名称',
    minWidth: 150,
    showOverflow: true,
  },
  {
    field: 'fitechFiller',
    title: '填表人',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'fitechChecker',
    title: '复核人',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'fitechPrincipal',
    title: '负责人',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 'auto',
  },
];

/**
 * 抽屉表单配置
 */
export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
    fieldName: 'bruId',
    label: 'bruId',
  },
  {
    component: 'ApiSelect',
    fieldName: 'legalInstNo',
    label: '法人机构',
    rules: 'required',
    componentProps: {
      api: getLpInstOptions,
      placeholder: '请选择法人机构',
      showSearch: true,
      allowClear: true,
      getPopupContainer,
      filterOption: (input: string, option: any) =>
        option.label.toLowerCase().includes(input.toLowerCase()),
    },
  },
  {
    component: 'Input',
    fieldName: 'legalInstName',
    label: '法人机构名称',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
  },
  {
    component: 'Select',
    fieldName: 'instNo',
    label: '机构',
    rules: 'required',
    componentProps: {
      options: [] as any[],
      placeholder: '请先选择法人机构',
      showSearch: true,
      allowClear: true,
      getPopupContainer,
      filterOption: (input: string, option: any) =>
        option.label.toLowerCase().includes(input.toLowerCase()),
    },
  },
  {
    component: 'Input',
    fieldName: 'instName',
    label: '机构名称',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
  },
  {
    component: 'ApiSelect',
    fieldName: 'reportNo',
    label: '报表',
    rules: 'required',
    componentProps: {
      api: getReportOptions,
      placeholder: '请选择报表',
      showSearch: true,
      allowClear: true,
      getPopupContainer,
      filterOption: (input: string, option: any) =>
        option.label.toLowerCase().includes(input.toLowerCase()),
    },
  },
  {
    component: 'Input',
    fieldName: 'reportName',
    label: '报表名称',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
  },
  {
    component: 'Input',
    fieldName: 'fitechFiller',
    label: '填表人',
  },
  {
    component: 'Input',
    fieldName: 'fitechChecker',
    label: '复核人',
  },
  {
    component: 'Input',
    fieldName: 'fitechPrincipal',
    label: '负责人',
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    formItemClass: 'items-start',
    label: '备注',
  },
];
