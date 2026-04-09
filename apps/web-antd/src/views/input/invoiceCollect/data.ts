import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { Tag } from 'ant-design-vue';
import { h } from 'vue';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';
import { lpInstList } from '#/api/system/dept';

async function loadInstOptions() {
  const data = await lpInstList();
  const list = Array.isArray(data) ? data : (data as any)?.data || [];
  return list.map((item: any) => ({
    label: item.deptNo ? `${item.deptName}[${item.deptNo}]` : item.deptName,
    value: String(item.deptId),
  }));
}

let instOptionsCache: any[] | null = null;
export async function getInstOptions() {
  if (!instOptionsCache) {
    instOptionsCache = await loadInstOptions();
  }
  return instOptionsCache;
}

/**
 * 任务状态颜色映射
 */
const taskStatusColorMap: Record<string, string> = {
  PENDING: 'default',
  SUBMITTED: 'processing',
  POLLING: 'processing',
  COMPLETED: 'success',
  FAILED: 'error',
  CANCELLED: 'warning',
  PARTIAL: 'warning',
};

/**
 * 查询表单配置
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'taxpayerNo',
    label: '纳税人识别号',
    componentProps: {
      placeholder: '请输入纳税人识别号',
    },
  },
  {
    component: 'Input',
    fieldName: 'requestNo',
    label: '请求编号',
    componentProps: {
      placeholder: '请输入请求编号',
    },
  },
  {
    component: 'Select',
    fieldName: 'taskStatus',
    label: '任务状态',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_COLLECT_TASK_STATUS),
      placeholder: '请选择任务状态',
      allowClear: true,
    },
  },
  {
    component: 'Select',
    fieldName: 'collectType',
    label: '归集类型',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_COLLECT_TYPE),
      placeholder: '请选择归集类型',
      allowClear: true,
    },
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  {
    field: 'taskNo',
    title: '任务编号',
    minWidth: 160,
    showOverflow: true,
    fixed: 'left',
  },
  {
    field: 'requestNo',
    title: '请求编号',
    minWidth: 160,
    showOverflow: true,
  },
  {
    field: 'taxpayerNo',
    title: '纳税人识别号',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'taxpayerName',
    title: '纳税人名称',
    minWidth: 150,
    showOverflow: true,
  },
  {
    field: 'collectType',
    title: '归集类型',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.collectType, DictEnum.INPUT_COLLECT_TYPE);
      },
    },
  },
  {
    field: 'billType',
    title: '发票类型',
    minWidth: 100,
    slots: {
      default: ({ row }) => renderDict(row.billType, DictEnum.INPUT_FPLX),
    },
  },
  {
    field: 'startDate',
    title: '开始日期',
    minWidth: 110,
  },
  {
    field: 'endDate',
    title: '结束日期',
    minWidth: 110,
  },
  {
    field: 'taskStatus',
    title: '任务状态',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        // 优先使用字典渲染，如果没有字典则用颜色映射
        try {
          return renderDict(row.taskStatus, DictEnum.INPUT_COLLECT_TASK_STATUS);
        } catch {
          const color = taskStatusColorMap[row.taskStatus] || 'default';
          return h(Tag, { color }, () => row.taskStatus);
        }
      },
    },
  },
  {
    field: 'progress',
    title: '进度',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        const { currentPackageNo, packageCount } = row;
        if (packageCount != null && packageCount > 0) {
          return `${currentPackageNo || 0} / ${packageCount}`;
        }
        return '-';
      },
    },
  },
  {
    field: 'totalCount',
    title: '总记录数',
    minWidth: 90,
    align: 'right',
  },
  {
    field: 'successCount',
    title: '成功数',
    minWidth: 80,
    align: 'right',
  },
  {
    field: 'failCount',
    title: '失败数',
    minWidth: 80,
    align: 'right',
  },
  {
    field: 'failureReason',
    title: '失败原因',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'submitTime',
    title: '提交时间',
    minWidth: 170,
    sortable: true,
  },
  {
    field: 'finishTime',
    title: '完成时间',
    minWidth: 170,
  },
  {
    field: 'createTime',
    title: '创建时间',
    minWidth: 170,
    sortable: true,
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
 * 创建归集任务表单配置
 */
export const createTaskSchema: FormSchemaGetter = () => [
  {
    component: 'ApiSelect',
    fieldName: 'instId',
    label: '机构',
    rules: 'required',
    componentProps: {
      api: getInstOptions,
      placeholder: '请选择机构（支持多选）',
      mode: 'multiple',
      showSearch: true,
      allowClear: true,
      getPopupContainer,
      filterOption: (input: string, option: any) =>
        option.label.toLowerCase().includes(input.toLowerCase()),
    },
  },
  {
    component: 'Select',
    fieldName: 'collectType',
    label: '归集类型',
    rules: 'selectRequired',
    help: '批量：按自然月拆分任务，适合大范围拉取或历史数据补采\n增量：按自然日拆分任务，适合每天的日常最新数据跟进',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_COLLECT_TYPE),
      placeholder: '请选择归集类型',
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'startDate',
    label: '开始日期',
    rules: 'required',
    help: '与结束日期共同决定归集发票的所属时间段。系统会自动将长周期智能切分为按日(增量)或按月(批量)的小任务以免超时。',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      placeholder: '请选择开始日期',
      class: 'w-full',
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'endDate',
    label: '结束日期',
    help: '若为空，则默认与开始日期相同（即只归集单日/单月的数据）。',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      placeholder: '请选择结束日期',
      class: 'w-full',
    },
  },
  {
    component: 'Switch',
    fieldName: 'forceRetry',
    label: '强制重试',
    defaultValue: false,
    componentProps: {
      class: 'w-auto',
    },
  },
];
