import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridPropTypes } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    componentProps: {
      placeholder: '请输入任务名称',
    },
    fieldName: 'jobName',
    label: '任务名称',
  },
  {
    component: 'Select',
    componentProps: {
      allowClear: true,
      filterOption: true,
      options: [
        { label: '正常', value: '0' },
        { label: '失败', value: '1' },
      ],
      placeholder: '请选择执行状态',
    },
    fieldName: 'status',
    label: '执行状态',
  },
  {
    component: 'RangePicker',
    fieldName: 'createTime',
    label: '执行时间',
  },
];

export const columns: VxeGridPropTypes.Columns = [
  {
    type: 'checkbox',
    width: 55,
  },
  {
    title: '日志编号',
    field: 'jobLogId',
    width: 150,
    align: 'center',
    showOverflow: 'tooltip',
  },
  {
    title: '任务名称',
    field: 'jobName',
    align: 'center',
    showOverflow: 'tooltip',
  },
  {
    title: '任务组名',
    field: 'jobGroup',
    align: 'center',
    showOverflow: 'tooltip',
    formatter: ({ cellValue }) => {
      const map: Record<string, string> = {
        DEFAULT: '默认',
        SYSTEM: '系统',
      };
      return map[cellValue] || cellValue;
    },
  },
  {
    title: '日志信息',
    field: 'jobMessage',
    align: 'center',
    showOverflow: 'tooltip',
  },
  {
    title: '执行状态',
    field: 'status',
    align: 'center',
    formatter: ({ cellValue }) => {
      return cellValue === '0' ? '正常' : '失败';
    },
  },
  {
    title: '执行时间',
    field: 'createTime',
    width: 180,
    align: 'center',
  },
  {
    slots: { default: 'action' },
    title: '操作',
    field: 'action',
    width: 100,
    align: 'center',
    fixed: 'right',
  },
];
