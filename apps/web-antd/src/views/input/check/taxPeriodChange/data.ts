import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

/**
 * 查询表单配置
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'gmfnsrsbh',
    label: '纳税人识别号',
    componentProps: {
      placeholder: '请输入纳税人识别号',
      allowClear: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'nsrmc',
    label: '纳税人名称',
    componentProps: {
      placeholder: '请输入纳税人名称',
      allowClear: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'skssq',
    label: '税款所属期',
    componentProps: {
      placeholder: '请输入税款所属期',
      allowClear: true,
    },
  },
  {
    component: 'Select',
    fieldName: 'zt',
    label: '状态',
    componentProps: {
      placeholder: '请选择状态',
      allowClear: true,
      options: [
        { label: '未变更', value: '0' },
        { label: '变更成功', value: '1' },
        { label: '变更失败', value: '2' },
        { label: '变更中', value: '3' },
      ],
    },
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    field: 'gmfnsrsbh',
    title: '纳税人识别号',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'nsrmc',
    title: '纳税人名称',
    minWidth: 200,
    showOverflow: true,
  },
  {
    field: 'skssq',
    title: '税款所属期',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'zt',
    title: '状态',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        const statusMap: Record<string, string> = {
          '0': '未变更',
          '1': '变更成功',
          '2': '变更失败',
          '3': '变更中',
        };
        return statusMap[row.zt] || row.zt;
      },
    },
  },
  {
    field: 'msg',
    title: '失败原因',
    minWidth: 200,
    showOverflow: true,
  },
  {
    field: 'operateuser',
    title: '处理人',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'createTime',
    title: '创建时间',
    minWidth: 160,
    formatter: 'formatDate',
  },
  {
    field: 'updateTime',
    title: '更新时间',
    minWidth: 160,
    formatter: 'formatDate',
  },
  {
    field: 'remark',
    title: '备注',
    minWidth: 150,
    showOverflow: true,
  },
];

/**
 * 抽屉表单配置
 */
// export const drawerSchema: FormSchemaGetter = () => [
//   {
//     component: 'Input',
//     dependencies: {
//       show: () => false,
//       triggerFields: [''],
//     },
//     fieldName: 'gmfnsrsbh',
//     label: '纳税人识别号',
//   },
//   {
//     component: 'Input',
//     fieldName: 'nsrmc',
//     label: '纳税人名称',
//     componentProps: {
//       placeholder: '请输入纳税人名称',
//     },
//   },
//   {
//     component: 'Input',
//     fieldName: 'skssq',
//     label: '税款所属期',
//     componentProps: {
//       placeholder: '请输入税款所属期',
//     },
//   },
//   {
//     component: 'Select',
//     fieldName: 'zt',
//     label: '状态',
//     componentProps: {
//       placeholder: '请选择状态',
//       options: [
//         { label: '未变更', value: '0' },
//         { label: '变更成功', value: '1' },
//         { label: '变更失败', value: '2' },
//         { label: '变更中', value: '3' },
//       ],
//     },
//   },
//   {
//     component: 'Textarea',
//     fieldName: 'msg',
//     formItemClass: 'items-start',
//     label: '变更失败原因',
//     componentProps: {
//       placeholder: '请输入变更失败原因',
//       rows: 3,
//     },
//   },
//   {
//     component: 'Input',
//     fieldName: 'operateuser',
//     label: '处理人',
//     componentProps: {
//       placeholder: '请输入处理人',
//     },
//   },
//   {
//     component: 'Textarea',
//     fieldName: 'remark',
//     formItemClass: 'items-start',
//     label: '备注',
//     componentProps: {
//       placeholder: '请输入备注',
//       rows: 3,
//     },
//   },
// ];