import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridPropTypes } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    componentProps: {
      placeholder: '请输入任务流程名称',
    },
    fieldName: 'jobName',
    label: '任务流程名称',
  },
  {
    component: 'Select',
    componentProps: {
      allowClear: true,
      filterOption: true,
      options: [
        { label: '默认', value: 'DEFAULT' },
        { label: '系统', value: 'SYSTEM' },
      ],
      placeholder: '请选择任务流程组名',
    },
    fieldName: 'jobGroup',
    label: '任务流程组名',
  },
  {
    component: 'Select',
    componentProps: {
      allowClear: true,
      filterOption: true,
      options: [
        { label: '正常', value: '0' },
        { label: '暂停', value: '1' },
      ],
      placeholder: '请选择任务流程状态',
    },
    fieldName: 'status',
    label: '任务流程状态',
  },
];

export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    componentProps: {
      placeholder: '请输入任务流程名称',
    },
    fieldName: 'jobName',
    label: '任务流程名称',
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      allowClear: true,
      filterOption: true,
      options: [
        { label: '默认', value: 'DEFAULT' },
        { label: '系统', value: 'SYSTEM' },
      ],
      placeholder: '请选择任务流程分组',
    },
    fieldName: 'jobGroup',
    label: '任务流程分组',
    rules: 'required',
  },
  {
    component: 'Input',
    componentProps: {
      placeholder: '请输入调用目标字符串',
    },
    fieldName: 'invokeTarget',
    label: '调用方法',
    rules: 'required',
    help: "Bean调用示例：ryTask.ryParams('ry')<br/>Class类调用示例：com.ruoyi.quartz.task.RyTask.ryParams('ry')<br/>参数说明：支持字符串，布尔类型，长整型，浮点型，整型",
  },
  {
    component: 'Input',
    fieldName: 'cronExpression',
    label: 'cron表达式',
    rules: 'required',
    formItemClass: 'col-span-2',
    slots: {
      default: 'cronExpression',
    },
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: [
        { label: '立即执行', value: '1' },
        { label: '执行一次', value: '2' },
        { label: '放弃执行', value: '3' },
      ],
    },
    fieldName: 'misfirePolicy',
    label: '执行策略',
    defaultValue: '1',
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: [
        { label: '允许', value: '0' },
        { label: '禁止', value: '1' },
      ],
    },
    fieldName: 'concurrent',
    label: '是否并发',
    defaultValue: '1',
  },
  {
    component: 'RadioGroup',
    componentProps: {
      options: [
        { label: '正常', value: '0' },
        { label: '暂停', value: '1' },
      ],
    },
    fieldName: 'status',
    label: '状态',
    defaultValue: '0',
  },
];

export const columns: VxeGridPropTypes.Columns = [
  {
    type: 'checkbox',
    width: 55,
  },
  {
    title: '任务流程编号',
    field: 'jobId',
    width: 180,
    align: 'left',
  },
  {
    title: '任务流程名称',
    field: 'jobName',
    width: 250,
    align: 'left',
    showOverflow: 'tooltip',
  },
  {
    title: '任务流程组名',
    field: 'jobGroup',
    width: 100,
    align: 'center',
    formatter: ({ cellValue }) => {
      const map: Record<string, string> = {
        DEFAULT: '默认',
        SYSTEM: '系统',
      };
      return map[cellValue] || cellValue;
    },
  },
  {
    title: '调用目标字符串',
    field: 'invokeTarget',
    width: 350,
    align: 'left',
    showOverflow: 'tooltip',
  },
  {
    title: 'cron执行表达式',
    field: 'cronExpression',
    width: 180,
    align: 'center',
    showOverflow: 'tooltip',
  },
  {
    slots: { default: 'status' },
    title: '状态',
    field: 'status',
    width: 80,
    align: 'center',
  },
  {
    slots: { default: 'action' },
    title: '操作',
    field: 'action',
    width: 200,
    align: 'center',
    fixed: 'right',
  },
];
